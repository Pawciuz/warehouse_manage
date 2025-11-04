-- Sample operations for worker@example.com
-- Adding these operations to demonstrate user activity

-- Operation 1: Worker adds 2 Intel Core i7 CPUs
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

-- Update the item quantity
UPDATE items 
SET quantity = quantity + 2,
    updated_at = NOW() - INTERVAL 2 DAY
WHERE sku = 'CPU-I7-12700K';

-- Operation 2: Worker removes 1 NVIDIA RTX 4070
INSERT INTO operations (user_id, item_id, type, quantity_before, quantity_after, notes, created_at)
SELECT 
    u.id AS user_id,
    i.id AS item_id,
    'REMOVE' AS type,
    i.quantity AS quantity_before,
    GREATEST(0, i.quantity - 1) AS quantity_after,  -- Prevent negative quantity
    'Wydanie do serwisu' AS notes,
    NOW() - INTERVAL 1 DAY AS created_at
FROM users u, items i 
WHERE u.email = 'worker@example.com' 
AND i.sku = 'GPU-RTX4070'
LIMIT 1;

-- Update the item quantity
UPDATE items 
SET quantity = GREATEST(0, quantity - 1),
    updated_at = NOW() - INTERVAL 1 DAY
WHERE sku = 'GPU-RTX4070';

-- Operation 3: Worker updates location of Intel Core i7
UPDATE items 
SET location = 'A2',
    updated_at = NOW() - INTERVAL 12 HOUR
WHERE sku = 'CPU-I7-12700K';

-- Log the location update
INSERT INTO operations (user_id, item_id, type, quantity_before, quantity_after, notes, created_at)
SELECT 
    u.id AS user_id,
    i.id AS item_id,
    'UPDATE' AS type,
    i.quantity AS quantity_before,
    i.quantity AS quantity_after,
    'Zmiana lokalizacji z A1 na A2' AS notes,
    NOW() - INTERVAL 12 HOUR AS created_at
FROM users u, items i 
WHERE u.email = 'worker@example.com' 
AND i.sku = 'CPU-I7-12700K'
LIMIT 1;
