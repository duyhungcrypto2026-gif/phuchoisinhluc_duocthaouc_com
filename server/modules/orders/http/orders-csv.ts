import { ORDER_STATUS_LABELS } from "../../../../shared/constants";
import type { Order } from "../../../../shared/contracts";

const HEADER = ["Mã đơn", "Ngày đặt", "Trạng thái", "Khách hàng", "Điện thoại", "Địa chỉ", "Sản phẩm", "Tạm tính", "Ghi chú"];
const date = new Intl.DateTimeFormat("sv-SE", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Ho_Chi_Minh" });

/** Dấu nháy đơn ở đầu ngăn Excel hiểu nội dung khách nhập là công thức. */
const cell = (value: string) => `"${(/^[=+\-@\t\r]/.test(value) ? `'${value}` : value).replace(/"/g, '""')}"`;

/** \uFEFF giúp Excel đọc đúng tiếng Việt. Số điện thoại viết dạng ="0..." để không mất số 0. */
export const ordersToCsv = (orders: Order[]) =>
  `\uFEFF${[
    HEADER.map(cell),
    ...orders.map((order) => [
      cell(order.code),
      cell(date.format(new Date(order.createdAt))),
      cell(ORDER_STATUS_LABELS[order.status]),
      cell(order.customer.name),
      `"=""${order.customer.phone}"""`,
      cell(order.customer.address),
      cell(order.lines.map((line) => `${line.quantity} x ${line.name}`).join("; ")),
      String(order.total),
      cell(order.customer.note),
    ]),
  ]
    .map((row) => row.join(","))
    .join("\r\n")}\r\n`;
