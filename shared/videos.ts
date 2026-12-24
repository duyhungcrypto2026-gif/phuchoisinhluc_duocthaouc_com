export type Video = { id: string; title: string; duration: string; image: string };

/**
 * Chọn từ kênh YouTube Thực Dưỡng Ngày Nay (link trong site.ts).
 * Chỉ thêm video nấu ăn hoặc kiến thức chung. Không thêm video kể chuyện khỏi bệnh hay giới thiệu sản phẩm chữa bệnh.
 */
export const videos: Video[] = [
  { id: "P54zGTiqgso", title: "Váng cháo gạo lứt", duration: "12:00", image: "/images/videos/vang-chao-gao-lut.webp" },
  { id: "tWTKZsssxBo", title: "Xích tiểu đậu, phổ tai và bí đỏ", duration: "9:52", image: "/images/videos/xich-tieu-dau-pho-tai-bi-do.webp" },
  { id: "JZT715NTOWQ", title: "Súp cá chép", duration: "18:12", image: "/images/videos/sup-ca-chep.webp" },
];
