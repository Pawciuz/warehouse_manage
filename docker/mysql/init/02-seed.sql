INSERT INTO roles (name) VALUES ('UNAUTHENTICATED') ON DUPLICATE KEY UPDATE name=name;
INSERT INTO roles (name) VALUES ('WORKER') ON DUPLICATE KEY UPDATE name=name;
INSERT INTO roles (name) VALUES ('MANAGER') ON DUPLICATE KEY UPDATE name=name;

INSERT INTO users (email, password_hash, full_name, role_id)
SELECT 'manager@example.com', '$2b$10$d8rY5U9nH7M71w8dFoAlluegtLxuUB2A/oAXIrCBAwSIBGdOmkmsi', 'Manager User', r.id
FROM roles r WHERE r.name = 'MANAGER'
ON DUPLICATE KEY UPDATE email=email;

INSERT INTO users (email, password_hash, full_name, role_id)
SELECT 'worker@example.com', '$2b$10$d8rY5U9nH7M71w8dFoAlluegtLxuUB2A/oAXIrCBAwSIBGdOmkmsi', 'Worker User', r.id
FROM roles r WHERE r.name = 'WORKER'
ON DUPLICATE KEY UPDATE email=email;

INSERT INTO categories (name, description) VALUES
('CPU', 'Procesory'),
('GPU', 'Karty graficzne'),
('RAM', 'Pamięci operacyjne'),
('STORAGE', 'Dyski twarde i SSD')
ON DUPLICATE KEY UPDATE name=name;

INSERT INTO items (category_id, name, sku, image_key, quantity, location)
SELECT c.id, 'Intel Core i7', 'CPU-I7-12700K', NULL, 10, 'A1'
FROM categories c WHERE c.name='CPU'
ON DUPLICATE KEY UPDATE sku=sku;

INSERT INTO items (category_id, name, sku, image_key, quantity, location)
SELECT c.id, 'NVIDIA RTX 4070', 'GPU-RTX4070', NULL, 5, 'B2'
FROM categories c WHERE c.name='GPU'
ON DUPLICATE KEY UPDATE sku=sku;

INSERT INTO operations (user_id, item_id, type, quantity_before, quantity_after, notes, created_at)
SELECT 
    u.id AS user_id,
    i.id AS item_id,
    'ADD' AS type,
    i.quantity AS quantity_before,
    i.quantity + 2 AS quantity_after,
    'Dostawa towaru' AS notes,
    NOW() - INTERVAL 2 DAY AS created_at
FROM users u, items i 
WHERE u.email = 'worker@example.com' 
AND i.sku = 'CPU-I7-12700K'
LIMIT 1;