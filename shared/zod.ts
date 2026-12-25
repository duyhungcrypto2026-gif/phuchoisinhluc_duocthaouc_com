import { z } from "zod";

/** Trang cấm chạy mã sinh từ chuỗi (CSP), nên phải tắt phần này của zod trước khi tạo schema đầu tiên. */
z.config({ jitless: true });

export { z };
