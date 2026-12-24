import type { z } from "zod";
import type { createOrderSchema, Order, OrderReceipt, OrderStatus } from "../../../../shared/contracts";
import { AppError } from "../../../kernel/errors";
import { assertTransition, createOrderCode, placeOrder } from "../domain/order";
import type { OrderRepository, ProductPrices } from "./ports";

const receiptOf = ({ code, lines, total, createdAt }: Order): OrderReceipt => ({ code, lines, total, createdAt });

export class OrderService {
  constructor(
    private readonly orders: OrderRepository,
    private readonly products: ProductPrices,
  ) {}

  async create(input: z.output<typeof createOrderSchema>): Promise<OrderReceipt> {
    const existing = await this.orders.find(input.id);
    if (existing) return this.replay(existing, input.customer.phone);

    const quantities = new Map<string, number>();
    for (const item of input.items) quantities.set(item.slug, (quantities.get(item.slug) ?? 0) + item.quantity);
    const products = await this.products.getSellableProducts([...quantities.keys()]);
    const lines = [...quantities].map(([slug, quantity]) => {
      const product = products.get(slug);
      if (!product) throw new AppError("conflict", "Một sản phẩm trong giỏ đã ngừng bán. Hãy xem lại giỏ hàng.");
      return { slug, name: product.name, unitPrice: product.price, quantity };
    });
    const order = placeOrder({
      id: input.id,
      code: createOrderCode(crypto.getRandomValues(new Uint8Array(7))),
      customer: input.customer,
      lines,
      expectedTotal: input.expectedTotal,
      now: new Date(),
    });
    try {
      await this.orders.save(order);
    } catch (error) {
      const saved = await this.orders.find(input.id);
      if (saved) return this.replay(saved, input.customer.phone);
      throw error;
    }
    return receiptOf(order);
  }

  list(filter: { status?: OrderStatus; page: number; pageSize: number }) {
    return this.orders.list(filter);
  }

  async changeStatus(id: string, to: OrderStatus) {
    const order = await this.orders.find(id);
    if (!order) throw new AppError("not_found", "Không tìm thấy đơn hàng.");
    assertTransition(order.status, to);
    await this.orders.changeStatus(id, order.status, to);
    return (await this.orders.find(id))!;
  }

  private replay(order: Order, phone: string) {
    if (order.customer.phone !== phone) throw new AppError("conflict", "Mã yêu cầu đặt hàng đã được dùng. Hãy tải lại trang.");
    return receiptOf(order);
  }
}
