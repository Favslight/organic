-- schema.sql
-- Users
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  fullname VARCHAR(120) NOT NULL,
  email VARCHAR(120) UNIQUE NOT NULL,
  phone VARCHAR(30),
  password TEXT NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'sales_girl', 'customer')),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Products
CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  description TEXT,
  price NUMERIC(12,2) NOT NULL,
  stock_quantity INTEGER NOT NULL DEFAULT 0,
  image_url TEXT,
  image_public_id TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Physical sales
CREATE TABLE IF NOT EXISTS physical_sales (
  id SERIAL PRIMARY KEY,
  sales_girl_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS physical_sale_items (
  id SERIAL PRIMARY KEY,
  sale_id INTEGER REFERENCES physical_sales(id) ON DELETE CASCADE,
  product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
  quantity INTEGER NOT NULL,
  price NUMERIC(12,2) NOT NULL,
  total NUMERIC(12,2) NOT NULL
);

-- Orders
CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  total_amount NUMERIC(12,2) NOT NULL,
  payment_reference VARCHAR(120),
  payment_status VARCHAR(20) NOT NULL DEFAULT 'pending',
  verified_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  verified_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_items (
  id SERIAL PRIMARY KEY,
  order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
  product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
  quantity INTEGER NOT NULL,
  price NUMERIC(12,2) NOT NULL
);

-- Restocks
CREATE TABLE IF NOT EXISTS restocks (
  id SERIAL PRIMARY KEY,
  admin_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
  quantity_added INTEGER NOT NULL,
  previous_stock INTEGER NOT NULL,
  new_stock INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Seed default admin
INSERT INTO users (fullname, email, phone, password, role)
SELECT 'Admin', 'admin@store.com', '', '$2b$10$4N6pS3t5p6u.7mPduqSg0eZCJzFZ2s2y2xZKKT2XxVOPb2.3xW1vK', 'admin'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'admin@store.com');
-- Password hash corresponds to: admin123
