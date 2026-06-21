-- ShopFlow Database Initialization
CREATE DATABASE IF NOT EXISTS shopflow_users    CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS shopflow_products CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS shopflow_orders   CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS shopflow_payments CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

GRANT ALL PRIVILEGES ON shopflow_users.*    TO 'shopflow'@'%';
GRANT ALL PRIVILEGES ON shopflow_products.* TO 'shopflow'@'%';
GRANT ALL PRIVILEGES ON shopflow_orders.*   TO 'shopflow'@'%';
GRANT ALL PRIVILEGES ON shopflow_payments.* TO 'shopflow'@'%';
FLUSH PRIVILEGES;

USE shopflow_products;

INSERT IGNORE INTO categories (id, name, description) VALUES
  ('cat-001', 'Electronics',   'Phones, Laptops, Gadgets'),
  ('cat-002', 'Fashion',       'Clothing, Shoes, Accessories'),
  ('cat-003', 'Home & Garden', 'Furniture, Decor, Appliances'),
  ('cat-004', 'Books',         'Fiction, Non-fiction, Textbooks'),
  ('cat-005', 'Sports',        'Equipment, Apparel, Accessories');

INSERT IGNORE INTO products
  (id, name, description, price, stock_quantity, category_id, status, brand, rating, review_count)
VALUES
  ('prod-001', 'iPhone 15 Pro',       'Apple iPhone 15 Pro 256GB Natural Titanium',      129900.00, 50,  'cat-001', 'ACTIVE', 'Apple',   4.8, 2300),
  ('prod-002', 'Samsung Galaxy S24',  'Samsung Galaxy S24 Ultra 512GB Titanium Black',    99900.00, 75,  'cat-001', 'ACTIVE', 'Samsung', 4.7, 1800),
  ('prod-003', 'MacBook Air M2',      'Apple MacBook Air 13-inch M2 8GB 256GB Space Grey',114900.00,30, 'cat-001', 'ACTIVE', 'Apple',   4.9, 950),
  ('prod-004', 'Nike Air Max 270',    'Mens Running Shoes Black White Size 8-12',           8999.00, 120,'cat-002', 'ACTIVE', 'Nike',    4.5, 567),
  ('prod-005', 'Clean Code',          'A Handbook of Agile Software Craftsmanship',           599.00, 200,'cat-004', 'ACTIVE', 'Pearson', 4.8, 12000),
  ('prod-006', 'System Design Interview', 'An Insiders Guide Vol 2 by Alex Xu',              999.00, 180,'cat-004', 'ACTIVE', 'ByteByteGo', 4.9, 8500),
  ('prod-007', 'Sony WH-1000XM5',    'Premium Noise Cancelling Wireless Headphones',      29990.00, 60, 'cat-001', 'ACTIVE', 'Sony',   4.7, 3400),
  ('prod-008', 'Yoga Mat Premium',    'Non-slip 6mm Thick Exercise Mat with Carry Bag',    1299.00, 200,'cat-005', 'ACTIVE', 'Decathlon',4.6, 890);
