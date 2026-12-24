import type { Order, OrderPage, OrderStatus } from "../../../../shared/contracts";

export interface OrderRepository {
  save(order: Order): Promise<void>;
  find(id: string): Promise<Order | null>;
  list(filter: { status?: OrderStatus; page: number; pageSize: number }): Promise<OrderPage>;
  changeStatus(id: string, from: OrderStatus, to: OrderStatus): Promise<void>;
}

export interface ProductPrices {
  getSellableProducts(slugs: string[]): Promise<Map<string, { slug: string; name: string; price: number }>>;
}
