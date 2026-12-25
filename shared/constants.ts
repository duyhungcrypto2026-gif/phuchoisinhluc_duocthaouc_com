import type { ArticleTopic, OrderStatus } from "./contracts";

/** Dùng chung cho giao diện và máy chủ. Không import zod để trang tải nhẹ. */
export const MAX_QUANTITY = 99;
export const LIST_PAGE_SIZE = 12;

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  new: "Chờ xác nhận",
  confirmed: "Đã xác nhận",
  shipping: "Đang giao",
  done: "Hoàn tất",
  cancelled: "Đã huỷ",
};

export const ORDER_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  new: ["confirmed", "cancelled"],
  confirmed: ["shipping", "cancelled"],
  shipping: ["done", "cancelled"],
  done: [],
  cancelled: [],
};

export const ARTICLE_TOPICS: Record<ArticleTopic, string> = {
  "an-uong": "Ăn uống cân bằng",
  "nguyen-lieu": "Nguyên liệu",
  "vao-bep": "Vào bếp",
  "an-toan": "An toàn thực phẩm",
  "loi-song": "Vận động và nghỉ ngơi",
  "gia-dinh": "Dinh dưỡng theo lứa tuổi",
  "suc-khoe": "Kiến thức sức khỏe",
};
