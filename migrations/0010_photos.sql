-- Ảnh miễn phí đã tìm cho từng bài. Bản gốc nằm ở Google Drive của chủ trang; ở đây chỉ giữ bản xem trước nhỏ và nguồn ảnh.
CREATE TABLE photo_slots (
  article_slug TEXT NOT NULL,
  slot TEXT NOT NULL,
  position INTEGER NOT NULL,
  label TEXT NOT NULL,
  query TEXT NOT NULL,
  page INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (article_slug, slot)
);

CREATE TABLE photos (
  id TEXT PRIMARY KEY,
  article_slug TEXT NOT NULL,
  slot TEXT NOT NULL,
  position INTEGER NOT NULL,
  provider TEXT NOT NULL,
  author TEXT NOT NULL,
  page_url TEXT NOT NULL,
  image_url TEXT NOT NULL,
  alt TEXT NOT NULL,
  preview TEXT NOT NULL,
  drive_id TEXT,
  redesign TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX photos_by_article ON photos (article_slug);

-- Khoá của kho ảnh và kết nối Google Drive, được mã hoá trước khi lưu.
CREATE TABLE photo_settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);

-- Nguồn của ảnh đầu bài khi ảnh lấy từ kho ảnh miễn phí.
ALTER TABLE articles ADD COLUMN image_credit TEXT;
