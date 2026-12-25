-- Bài viết thêm, sửa hoặc ẩn từ trang quản trị. Dòng trùng slug với bài có sẵn trong mã sẽ thay bài đó.
CREATE TABLE articles (
  slug TEXT PRIMARY KEY,
  topic TEXT NOT NULL,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  body TEXT NOT NULL,
  sources TEXT NOT NULL DEFAULT '[]',
  image TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  ai_written INTEGER NOT NULL DEFAULT 0,
  notes TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE article_images (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  data TEXT NOT NULL,
  created_at TEXT NOT NULL
);

-- Hàng chờ chủ đề cho hệ thống tự viết bài.
CREATE TABLE article_ideas (
  id TEXT PRIMARY KEY,
  topic TEXT NOT NULL,
  title TEXT NOT NULL,
  search_term TEXT NOT NULL DEFAULT '',
  source_urls TEXT NOT NULL DEFAULT '[]',
  status TEXT NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'writing', 'failed')),
  error TEXT NOT NULL DEFAULT '',
  started_at TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE article_settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
INSERT INTO article_settings (key, value) VALUES ('auto_write', '1');

INSERT INTO article_ideas (id, topic, title, search_term, source_urls, created_at) VALUES
  ('goi-y-01', 'nguyen-lieu', 'Gừng trong bếp: cách dùng và ai cần thận trọng', 'ginger', '["https://www.nccih.nih.gov/health/ginger"]', '2026-12-25T00:00:01Z'),
  ('goi-y-02', 'loi-song', 'Uống đủ nước mỗi ngày và dấu hiệu thiếu nước', 'dehydration', '["https://medlineplus.gov/dehydration.html"]', '2026-12-25T00:00:02Z'),
  ('goi-y-03', 'suc-khoe', 'Thảo mộc và thuốc: vì sao cần báo bác sĩ những gì bạn đang dùng', 'herbal medicine', '["https://www.nccih.nih.gov/health/providers/digest/herb-drug-interactions-science"]', '2026-12-25T00:00:03Z'),
  ('goi-y-04', 'loi-song', 'Giữ sức khỏe trong những ngày nắng nóng', 'heat illness', '["https://www.nhs.uk/live-well/seasonal-health/heatwave-how-to-cope-in-hot-weather/"]', '2026-12-25T00:00:04Z'),
  ('goi-y-05', 'an-toan', 'Dị ứng thực phẩm: nhận biết và cách đọc nhãn', 'food allergy', '[]', '2026-12-25T00:00:05Z'),
  ('goi-y-06', 'an-uong', 'Cà phê, trà và lượng caffeine trong ngày', 'caffeine', '[]', '2026-12-25T00:00:06Z'),
  ('goi-y-07', 'gia-dinh', 'Chăm sóc răng miệng cho cả nhà', 'dental health', '[]', '2026-12-25T00:00:07Z'),
  ('goi-y-08', 'loi-song', 'Ngồi làm việc lâu: giữ lưng và cổ thoải mái', 'back pain', '[]', '2026-12-25T00:00:08Z'),
  ('goi-y-09', 'an-uong', 'Chất béo trong bữa ăn: loại nào nên ưu tiên', 'dietary fats', '[]', '2026-12-25T00:00:09Z'),
  ('goi-y-10', 'gia-dinh', 'Trẻ kén ăn: cha mẹ có thể làm gì', 'toddler nutrition', '[]', '2026-12-25T00:00:10Z');
