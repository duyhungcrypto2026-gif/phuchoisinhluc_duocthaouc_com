import { useQuery } from "@tanstack/react-query";
import { useSyncExternalStore } from "react";
import { MAX_QUANTITY } from "../../../shared/constants";
import type { ProductSummary } from "../../../shared/contracts";
import { api } from "../../shared/api";

const KEY = "phsl-cart";
type Cart = Record<string, number>;

const read = (): Cart => {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    if (typeof saved !== "object" || saved === null) return {};
    return Object.fromEntries(Object.entries(saved).filter(([, quantity]) => Number.isInteger(quantity) && quantity >= 1 && quantity <= MAX_QUANTITY)) as Cart;
  } catch {
    return {};
  }
};

let cart = read();
/** Tăng mỗi lần khách thêm hàng, để hiện thông báo. */
let additions = 0;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

function write(next: Cart) {
  cart = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Trình duyệt chặn lưu trữ: giỏ hàng vẫn dùng được đến khi đóng trang.
  }
  notify();
}

window.addEventListener("storage", (event) => {
  if (event.key !== KEY && event.key !== null) return;
  cart = read();
  notify();
});

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const cartActions = {
  add: (items: Record<string, number>) => {
    additions += 1;
    const next = { ...cart };
    for (const [slug, quantity] of Object.entries(items)) next[slug] = Math.min(MAX_QUANTITY, (next[slug] ?? 0) + quantity);
    write(next);
  },
  set: (slug: string, quantity: number) => write({ ...cart, [slug]: Math.max(1, Math.min(MAX_QUANTITY, quantity)) }),
  remove: (...slugs: string[]) => write(Object.fromEntries(Object.entries(cart).filter(([slug]) => !slugs.includes(slug)))),
  clear: () => write({}),
};

export function useCart() {
  const items = useSyncExternalStore(subscribe, () => cart);
  return { items, count: Object.values(items).reduce((sum, quantity) => sum + quantity, 0) };
}

export const useCartAdditions = () => useSyncExternalStore(subscribe, () => additions);

export type CartLine = { product: ProductSummary; quantity: number };

export function useCartLines() {
  const { items } = useCart();
  const slugs = Object.keys(items);
  const query = useQuery({
    queryKey: ["products", "cart", slugs.toSorted()],
    queryFn: () => api.pricedProducts({ slugs: slugs.join(","), pageSize: 50 }),
    enabled: slugs.length > 0,
    staleTime: 0,
    placeholderData: (previous) => previous,
  });
  const products = new Map(query.data?.items.map((product) => [product.slug, product]));
  const lines: CartLine[] = slugs.flatMap((slug) => {
    const product = products.get(slug);
    return product ? [{ product, quantity: items[slug]! }] : [];
  });
  const settled = query.isSuccess && !query.isPlaceholderData;
  return {
    query,
    lines,
    isEmpty: slugs.length === 0,
    unavailable: settled ? slugs.filter((slug) => !products.has(slug)) : [],
    total: lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0),
  };
}
