/** Ảnh sản phẩm có sẵn trong mã có bản 800px và bản "-400". Ảnh tải lên từ trang quản trị chỉ có một cỡ. */
export const srcSet = (path: string) => (path.startsWith("/images/") ? `${path.replace(/\.webp$/, "-400.webp")} 400w, ${path} 800w` : undefined);

/** Dùng cả khi hiện ảnh lẫn khi tải trước ảnh, để trình duyệt chỉ tải một lần. */
export const PRODUCT_IMAGE_SIZES = "(min-width: 768px) 32rem, 100vw";

/** Hình minh hoạ vẽ sẵn cho bài viết có thêm bản "-600" rộng 600px. Ảnh tải lên từ trang quản trị chỉ có một cỡ. */
export const articleSrcSet = (path: string) => (path.startsWith("/images/articles/") ? `${path.replace(/\.webp$/, "-600.webp")} 600w, ${path} 1200w` : undefined);

/** Ảnh do hệ thống tự viết bài vẽ có mã bắt đầu bằng "ai-". */
export const isAiImage = (path: string) => /^\/api\/(?:media|articles\/images)\/ai-/.test(path);
