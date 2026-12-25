-- Kho ảnh chung cho bài viết và sản phẩm. Ảnh lớn được chia thành nhiều phần vì D1 giới hạn 2 MB mỗi dòng.
CREATE TABLE media (
  id TEXT NOT NULL,
  position INTEGER NOT NULL,
  type TEXT NOT NULL,
  data TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY (id, position)
);
-- Bảng article_images được giữ lại để bản trang cũ còn đọc được trong lúc cập nhật. Mã mới không dùng nữa.
INSERT INTO media (id, position, type, data, created_at) SELECT id, 0, type, data, created_at FROM article_images;

-- Lựa chọn mô hình AI. Khoá API được mã hoá trước khi lưu, xem server/modules/ai.
CREATE TABLE ai_settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
