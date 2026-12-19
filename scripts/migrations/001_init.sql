-- RWASI Shop — initial schema
-- Compatible with PostgreSQL 13+ (local, self-hosted, or Supabase)

CREATE TABLE IF NOT EXISTS users (
  id            bigserial PRIMARY KEY,
  name          text        NOT NULL,
  email         text        NOT NULL UNIQUE,
  password_hash text        NOT NULL,
  role          text        NOT NULL DEFAULT 'customer'
                CHECK (role IN ('customer', 'admin')),
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sessions (
  token        text PRIMARY KEY,
  user_id      bigint      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at   timestamptz NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  user_agent   text
);
CREATE INDEX IF NOT EXISTS sessions_user_id_idx ON sessions(user_id);
CREATE INDEX IF NOT EXISTS sessions_expires_at_idx ON sessions(expires_at);

CREATE TABLE IF NOT EXISTS products (
  id           bigserial PRIMARY KEY,
  name         text        NOT NULL,
  slug         text        NOT NULL UNIQUE,
  description  text        NOT NULL DEFAULT '',
  price_cents  integer     NOT NULL CHECK (price_cents >= 0),
  category     text        NOT NULL DEFAULT 'General',
  image_url    text,
  stock        integer     NOT NULL DEFAULT 0 CHECK (stock >= 0),
  featured     boolean     NOT NULL DEFAULT false,
  active       boolean     NOT NULL DEFAULT true,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS products_category_idx ON products(category);
CREATE INDEX IF NOT EXISTS products_active_idx ON products(active);

CREATE TABLE IF NOT EXISTS orders (
  id               bigserial PRIMARY KEY,
  user_id          bigint      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status           text        NOT NULL DEFAULT 'pending'
                   CHECK (status IN ('pending', 'paid', 'shipped', 'delivered', 'cancelled')),
  subtotal_cents   integer     NOT NULL CHECK (subtotal_cents >= 0),
  shipping_cents   integer     NOT NULL DEFAULT 0 CHECK (shipping_cents >= 0),
  total_cents      integer     NOT NULL CHECK (total_cents >= 0),
  recipient_name   text        NOT NULL,
  address_line1    text        NOT NULL,
  address_line2    text,
  city             text        NOT NULL,
  postal_code      text        NOT NULL,
  country          text        NOT NULL,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS orders_user_id_idx ON orders(user_id);
CREATE INDEX IF NOT EXISTS orders_status_idx ON orders(status);

CREATE TABLE IF NOT EXISTS order_items (
  id               bigserial PRIMARY KEY,
  order_id         bigint      NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id       bigint      REFERENCES products(id) ON DELETE SET NULL,
  product_name     text        NOT NULL,
  product_image    text,
  unit_price_cents integer     NOT NULL CHECK (unit_price_cents >= 0),
  quantity         integer     NOT NULL CHECK (quantity > 0)
);
CREATE INDEX IF NOT EXISTS order_items_order_id_idx ON order_items(order_id);
