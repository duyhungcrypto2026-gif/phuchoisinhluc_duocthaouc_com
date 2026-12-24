CREATE TABLE categories (
  slug TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  image TEXT NOT NULL,
  position INTEGER NOT NULL
);

CREATE TABLE tags (
  slug TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  position INTEGER NOT NULL
);

CREATE TABLE products (
  slug TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  price INTEGER NOT NULL CHECK (price >= 0),
  compare_at_price INTEGER,
  images TEXT NOT NULL DEFAULT '[]',
  summary TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  category_slug TEXT REFERENCES categories (slug),
  search_text TEXT NOT NULL,
  is_featured INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1
);
CREATE INDEX products_by_category ON products (category_slug, is_active);

CREATE TABLE product_tags (
  product_slug TEXT NOT NULL REFERENCES products (slug),
  tag_slug TEXT NOT NULL REFERENCES tags (slug),
  PRIMARY KEY (product_slug, tag_slug)
);
CREATE INDEX product_tags_by_tag ON product_tags (tag_slug);

CREATE TABLE orders (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL CHECK (status IN ('new', 'confirmed', 'shipping', 'done', 'cancelled')),
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_address TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  total INTEGER NOT NULL CHECK (total >= 0),
  created_at TEXT NOT NULL
);
CREATE INDEX orders_by_status ON orders (status, created_at);
CREATE INDEX orders_by_date ON orders (created_at);

CREATE TABLE order_lines (
  order_id TEXT NOT NULL REFERENCES orders (id),
  product_slug TEXT NOT NULL,
  product_name TEXT NOT NULL,
  unit_price INTEGER NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  PRIMARY KEY (order_id, product_slug)
);
