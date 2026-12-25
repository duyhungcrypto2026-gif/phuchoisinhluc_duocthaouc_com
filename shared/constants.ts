import type { ArticleTopic, OrderStatus, PhotoProviderId } from "./contracts";

/** Dùng chung cho giao diện và máy chủ. Không import zod để trang tải nhẹ. */
export const MAX_QUANTITY = 99;
export const LIST_PAGE_SIZE = 12;

/** Có sẵn trên Cloudflare, sửa được ảnh có sẵn và gần như miễn phí. */
export const DEFAULT_REDRAW = { provider: "cloudflare" as const, model: "@cf/black-forest-labs/flux-2-klein-4b" };

/** Kho ảnh miễn phí. Cả hai cho phép chỉnh sửa và dùng thương mại, không cho tải hàng loạt. */
export const PHOTO_PROVIDERS: Record<PhotoProviderId, { name: string; url: string; license: string; keyUrl: string }> = {
  pexels: { name: "Pexels", url: "https://www.pexels.com", license: "https://www.pexels.com/license/", keyUrl: "https://www.pexels.com/api/key/" },
  pixabay: { name: "Pixabay", url: "https://pixabay.com", license: "https://pixabay.com/service/license-summary/", keyUrl: "https://pixabay.com/api/docs/" },
};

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
