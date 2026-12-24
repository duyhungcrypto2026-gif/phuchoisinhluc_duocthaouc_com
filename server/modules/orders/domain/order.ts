import { ORDER_TRANSITIONS } from "../../../../shared/constants";
import type { Customer, Order, OrderLine, OrderStatus } from "../../../../shared/contracts";
import { AppError } from "../../../kernel/errors";

const CODE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

export const createOrderCode = (random: Uint8Array) =>
  `PH${Array.from(random.slice(0, 7), (byte) => CODE_ALPHABET[byte % CODE_ALPHABET.length]).join("")}`;

export const totalOf = (lines: OrderLine[]) => lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);

export function placeOrder(input: { id: string; code: string; customer: Customer; lines: OrderLine[]; expectedTotal: number; now: Date }): Order {
  const total = totalOf(input.lines);
  if (total !== input.expectedTotal) throw new AppError("price_changed", "Giá vừa được cập nhật. Hãy xem lại giỏ hàng trước khi đặt.");
  return { id: input.id, code: input.code, status: "new", customer: input.customer, lines: input.lines, total, createdAt: input.now.toISOString() };
}

export function assertTransition(from: OrderStatus, to: OrderStatus) {
  if (!ORDER_TRANSITIONS[from].includes(to)) throw new AppError("conflict", "Đơn hàng đã đổi trạng thái. Hãy tải lại danh sách.");
}
