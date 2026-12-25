-- Sản phẩm gợi ý trong bài viết. Bài không có dòng nào thì trang tự chọn theo nguyên liệu.
CREATE TABLE article_products (
  article_slug TEXT PRIMARY KEY,
  mode TEXT NOT NULL CHECK (mode IN ('manual', 'off')),
  product_slugs TEXT NOT NULL DEFAULT '[]'
);

-- Số lần khách bấm Xem nơi bán, cộng dồn theo ngày. Không lưu gì về người bấm.
CREATE TABLE contact_clicks (
  day TEXT NOT NULL,
  article_slug TEXT NOT NULL,
  product_slug TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, article_slug, product_slug)
);
