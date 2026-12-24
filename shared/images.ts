/** Mỗi ảnh sản phẩm có bản 800px và bản "-400" rộng 400px. */
export const srcSet = (path: string) => `${path.replace(/\.webp$/, "-400.webp")} 400w, ${path} 800w`;

/** Dùng cả khi hiện ảnh lẫn khi tải trước ảnh, để trình duyệt chỉ tải một lần. */
export const PRODUCT_IMAGE_SIZES = "(min-width: 768px) 32rem, 100vw";
