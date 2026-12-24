import type { Order, OrderLine, OrderPage, OrderStatus } from "../../../../shared/contracts";
import type { Database, SqlValue } from "../../../kernel/database";
import type { OrderFilter, OrderRepository } from "../application/ports";

type OrderRow = {
  id: string;
  code: string;
  status: OrderStatus;
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  note: string;
  total: number;
  created_at: string;
};
type LineRow = { order_id: string; product_slug: string; product_name: string; unit_price: number; quantity: number };

export class SqlOrderRepository implements OrderRepository {
  constructor(private readonly db: Database) {}

  save(order: Order) {
    const { customer } = order;
    return this.db.batch([
      {
        sql: `INSERT INTO orders (id, code, status, customer_name, customer_phone, customer_address, note, total, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        params: [order.id, order.code, order.status, customer.name, customer.phone, customer.address, customer.note, order.total, order.createdAt],
      },
      ...order.lines.map((line) => ({
        sql: `INSERT INTO order_lines (order_id, product_slug, product_name, unit_price, quantity) VALUES (?, ?, ?, ?, ?)`,
        params: [order.id, line.slug, line.name, line.unitPrice, line.quantity],
      })),
    ]);
  }

  async find(id: string) {
    const rows = await this.db.all<OrderRow>("SELECT * FROM orders WHERE id = ?", [id]);
    return (await this.withLines(rows))[0] ?? null;
  }

  async findByCode(code: string) {
    const rows = await this.db.all<OrderRow>("SELECT * FROM orders WHERE code = ?", [code]);
    return (await this.withLines(rows))[0] ?? null;
  }

  async list({ status, q, page, pageSize }: OrderFilter): Promise<OrderPage> {
    const where: string[] = [];
    const params: SqlValue[] = [];
    if (status) {
      where.push("status = ?");
      params.push(status);
    }
    if (q) {
      where.push("(instr(code, ?) > 0 OR instr(customer_phone, ?) > 0 OR instr(customer_name, ?) > 0)");
      params.push(q.toUpperCase(), q.replace(/[\s.-]/g, "").replace(/^\+84/, "0"), q);
    }
    const condition = where.length ? ` WHERE ${where.join(" AND ")}` : "";
    const [rows, [count]] = await Promise.all([
      this.db.all<OrderRow>(`SELECT * FROM orders${condition} ORDER BY created_at DESC LIMIT ? OFFSET ?`, [...params, pageSize, (page - 1) * pageSize]),
      this.db.all<{ total: number }>(`SELECT count(*) AS total FROM orders${condition}`, params),
    ]);
    return { items: await this.withLines(rows), total: count?.total ?? 0, page, pageSize };
  }

  changeStatus(id: string, from: OrderStatus, to: OrderStatus) {
    return this.db.batch([{ sql: "UPDATE orders SET status = ? WHERE id = ? AND status = ?", params: [to, id, from] }]);
  }

  private async withLines(rows: OrderRow[]): Promise<Order[]> {
    if (!rows.length) return [];
    const lines = await this.db.all<LineRow>(
      `SELECT * FROM order_lines WHERE order_id IN (${rows.map(() => "?").join(",")}) ORDER BY rowid`,
      rows.map((row) => row.id),
    );
    return rows.map((row) => ({
      id: row.id,
      code: row.code,
      status: row.status,
      customer: { name: row.customer_name, phone: row.customer_phone, address: row.customer_address, note: row.note },
      lines: lines
        .filter((line) => line.order_id === row.id)
        .map((line): OrderLine => ({ slug: line.product_slug, name: line.product_name, unitPrice: line.unit_price, quantity: line.quantity })),
      total: row.total,
      createdAt: row.created_at,
    }));
  }
}
