import type { Order, OrderPage, OrderStatus } from "../../../../shared/contracts";

export type OrderFilter = { status?: OrderStatus; q?: string; page: number; pageSize: number };

export interface OrderRepository {
  save(order: Order): Promise<void>;
  find(id: string): Promise<Order | null>;
  findByCode(code: string): Promise<Order | null>;
  list(filter: OrderFilter): Promise<OrderPage>;
  changeStatus(id: string, from: OrderStatus, to: OrderStatus): Promise<void>;
}

export interface ProductPrices {
  getSellableProducts(slugs: string[]): Promise<Map<string, { slug: string; name: string; price: number }>>;
}
