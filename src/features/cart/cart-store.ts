import { useQuery } from "@tanstack/react-query";
import { useSyncExternalStore } from "react";
import { z } from "zod";
import { MAX_QUANTITY, type Product } from "../../../shared/contracts";
import { api } from "../../shared/api";

const KEY = "phsl-cart";
const cartSchema = z.record(z.string(), z.number().int().min(1).max(MAX_QUANTITY));
type Cart = z.infer<typeof cartSchema>;

const read = (): Cart => {
  try {
    return cartSchema.parse(JSON.parse(localStorage.getItem(KEY) ?? "{}"));
  } catch {
    return {};
  }
};

let cart = read();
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
  add: (slug: string, quantity: number) => write({ ...cart, [slug]: Math.min(MAX_QUANTITY, (cart[slug] ?? 0) + quantity) }),
  set: (slug: string, quantity: number) => write({ ...cart, [slug]: Math.max(1, Math.min(MAX_QUANTITY, quantity)) }),
  remove: (...slugs: string[]) => write(Object.fromEntries(Object.entries(cart).filter(([slug]) => !slugs.includes(slug)))),
  clear: () => write({}),
};

export function useCart() {
  const items = useSyncExternalStore(subscribe, () => cart);
  return { items, count: Object.values(items).reduce((sum, quantity) => sum + quantity, 0) };
}

export type CartLine = { product: Product; quantity: number };

export function useCartLines() {
  const { items } = useCart();
  const slugs = Object.keys(items);
  const query = useQuery({
    queryKey: ["products", "cart", slugs.toSorted()],
    queryFn: () => api.products({ slugs: slugs.join(","), pageSize: 50 }),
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
