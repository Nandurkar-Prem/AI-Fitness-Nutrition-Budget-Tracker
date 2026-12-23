-- V16__seed_india_fruits.sql
-- Seeds native, regional, and imported fruits available in India.
-- Safe to re-run: skips rows that already exist by case-insensitive name.

INSERT INTO foods (
    name,
    description,
    category,
    dietary_type,
    nutrition_basis_quantity,
    nutrition_basis_unit,
    calories,
    protein,
    carbohydrates,
    fats,
    fiber,
    active,
    image_url,
    created_at,
    updated_at
)
SELECT
    seed.name,
    seed.description,
    seed.category,
    seed.dietary_type,
    seed.nutrition_basis_quantity,
    seed.nutrition_basis_unit,
    seed.calories,
    seed.protein,
    seed.carbohydrates,
    seed.fats,
    seed.fiber,
    seed.active,
    seed.image_url,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
FROM (
         SELECT 'Banana' AS name, 'Robusta or Yelakki banana' AS description, 'FRUITS' AS category, 'VEGAN' AS dietary_type, 1.00 AS nutrition_basis_quantity, 'PIECE' AS nutrition_basis_unit, 105.00 AS calories, 1.30 AS protein, 27.00 AS carbohydrates, 0.40 AS fats, 3.10 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Apple', 'Shimla, Gala, or Red Delicious apple', 'FRUITS', 'VEGAN', 1.00, 'PIECE', 95.00, 0.50, 25.10, 0.30, 4.40, true, NULL
         UNION ALL SELECT 'Orange', 'Fresh citrus fruit (Nagpur/Valencia)', 'FRUITS', 'VEGAN', 1.00, 'PIECE', 62.00, 1.20, 15.40, 0.20, 3.10, true, NULL
         UNION ALL SELECT 'Sweet Lime (Mosambi)', 'Fresh Indian mosambi', 'FRUITS', 'VEGAN', 1.00, 'PIECE', 43.00, 0.80, 9.30, 0.30, 0.50, true, NULL
         UNION ALL SELECT 'Lemon / Lime', 'Culinary and beverage citrus', 'FRUITS', 'VEGAN', 1.00, 'PIECE', 20.00, 0.40, 6.50, 0.20, 2.40, true, NULL
         UNION ALL SELECT 'Guava', 'Fresh amrood', 'FRUITS', 'VEGAN', 1.00, 'PIECE', 68.00, 2.60, 14.30, 1.00, 5.40, true, NULL
         UNION ALL SELECT 'Pomegranate', 'Whole pomegranate', 'FRUITS', 'VEGAN', 1.00, 'PIECE', 140.00, 3.00, 33.00, 2.00, 7.00, true, NULL
         UNION ALL SELECT 'Mango', 'Ripe seasonal mango (Alphonso/Kesar/Dasheri)', 'FRUITS', 'VEGAN', 1.00, 'PIECE', 150.00, 1.40, 35.00, 0.60, 3.70, true, NULL
         UNION ALL SELECT 'Chikoo (Sapota)', 'Ripe sapota fruit', 'FRUITS', 'VEGAN', 1.00, 'PIECE', 83.00, 0.40, 20.00, 1.10, 5.30, true, NULL
         UNION ALL SELECT 'Custard Apple (Sitaphal)', 'Ripe sitaphal', 'FRUITS', 'VEGAN', 1.00, 'PIECE', 125.00, 2.00, 30.00, 0.80, 5.00, true, NULL
         UNION ALL SELECT 'Kiwi', 'Green or gold kiwi fruit', 'FRUITS', 'VEGAN', 1.00, 'PIECE', 42.00, 0.80, 10.10, 0.40, 2.10, true, NULL
         UNION ALL SELECT 'Pear', 'Nashpati or Bartlett pear', 'FRUITS', 'VEGAN', 1.00, 'PIECE', 100.00, 0.60, 26.60, 0.20, 5.50, true, NULL
         UNION ALL SELECT 'Peach', 'Aadu / fresh peach', 'FRUITS', 'VEGAN', 1.00, 'PIECE', 58.00, 1.40, 14.30, 0.40, 2.30, true, NULL
         UNION ALL SELECT 'Plum', 'Aloo Bukhara / fresh plum', 'FRUITS', 'VEGAN', 1.00, 'PIECE', 30.00, 0.50, 7.50, 0.20, 0.90, true, NULL
         UNION ALL SELECT 'Avocado', 'Fresh avocado', 'FRUITS', 'VEGAN', 1.00, 'PIECE', 240.00, 3.00, 12.00, 22.00, 10.00, true, NULL
         UNION ALL SELECT 'Dragon Fruit', 'Red or white pitaya', 'FRUITS', 'VEGAN', 1.00, 'PIECE', 120.00, 2.00, 26.00, 0.50, 5.00, true, NULL
         UNION ALL SELECT 'Persimmon', 'Ramphal / Japani phal', 'FRUITS', 'VEGAN', 1.00, 'PIECE', 118.00, 1.00, 31.20, 0.30, 6.00, true, NULL
         UNION ALL SELECT 'Starfruit', 'Kamrak / carambola', 'FRUITS', 'VEGAN', 1.00, 'PIECE', 28.00, 0.90, 6.10, 0.30, 2.50, true, NULL
         UNION ALL SELECT 'Passion Fruit', 'Fresh passion fruit', 'FRUITS', 'VEGAN', 1.00, 'PIECE', 18.00, 0.40, 4.20, 0.10, 1.90, true, NULL
         UNION ALL SELECT 'Fig (Fresh)', 'Fresh anjeer', 'FRUITS', 'VEGAN', 1.00, 'PIECE', 37.00, 0.40, 9.60, 0.20, 1.50, true, NULL
         UNION ALL SELECT 'Tender Coconut Flesh', 'Fresh malai / tender coconut meat', 'FRUITS', 'VEGAN', 1.00, 'PIECE', 150.00, 1.50, 6.50, 14.00, 3.00, true, NULL
         UNION ALL SELECT 'Wood Apple', 'Bael / kaitha fruit', 'FRUITS', 'VEGAN', 1.00, 'PIECE', 140.00, 1.80, 31.80, 0.30, 2.90, true, NULL
         UNION ALL SELECT 'Watermelon', 'Fresh watermelon flesh', 'FRUITS', 'VEGAN', 100.00, 'GRAM', 30.00, 0.60, 7.60, 0.20, 0.40, true, NULL
         UNION ALL SELECT 'Muskmelon', 'Kharbuja / cantaloupe flesh', 'FRUITS', 'VEGAN', 100.00, 'GRAM', 34.00, 0.80, 8.20, 0.20, 0.90, true, NULL
         UNION ALL SELECT 'Papaya', 'Ripe papaya flesh', 'FRUITS', 'VEGAN', 100.00, 'GRAM', 43.00, 0.50, 10.80, 0.30, 1.70, true, NULL
         UNION ALL SELECT 'Pineapple', 'Fresh pineapple chunks', 'FRUITS', 'VEGAN', 100.00, 'GRAM', 50.00, 0.50, 13.10, 0.10, 1.40, true, NULL
         UNION ALL SELECT 'Jackfruit (Ripe)', 'Ripe kathal bulbs', 'FRUITS', 'VEGAN', 100.00, 'GRAM', 95.00, 1.70, 23.20, 0.60, 1.50, true, NULL
         UNION ALL SELECT 'Grapes', 'Green, red, or black grapes', 'FRUITS', 'VEGAN', 100.00, 'GRAM', 69.00, 0.70, 18.10, 0.20, 0.90, true, NULL
         UNION ALL SELECT 'Strawberry', 'Fresh strawberries', 'FRUITS', 'VEGAN', 100.00, 'GRAM', 32.00, 0.70, 7.70, 0.30, 2.00, true, NULL
         UNION ALL SELECT 'Blueberry', 'Fresh blueberries', 'FRUITS', 'VEGAN', 100.00, 'GRAM', 57.00, 0.70, 14.50, 0.30, 2.40, true, NULL
         UNION ALL SELECT 'Raspberry / Blackberry', 'Fresh berries', 'FRUITS', 'VEGAN', 100.00, 'GRAM', 52.00, 1.20, 11.90, 0.70, 6.50, true, NULL
         UNION ALL SELECT 'Jamun', 'Indian blackberry', 'FRUITS', 'VEGAN', 100.00, 'GRAM', 62.00, 0.70, 15.60, 0.20, 0.90, true, NULL
         UNION ALL SELECT 'Ber (Jujube)', 'Indian bor / jujube', 'FRUITS', 'VEGAN', 100.00, 'GRAM', 79.00, 1.20, 20.20, 0.20, 1.80, true, NULL
         UNION ALL SELECT 'Lychee', 'Fresh lychee', 'FRUITS', 'VEGAN', 100.00, 'GRAM', 66.00, 0.80, 16.50, 0.40, 1.30, true, NULL
         UNION ALL SELECT 'Cherry', 'Fresh cherries', 'FRUITS', 'VEGAN', 100.00, 'GRAM', 63.00, 1.10, 16.00, 0.20, 2.10, true, NULL
         UNION ALL SELECT 'Amla', 'Indian gooseberry', 'FRUITS', 'VEGAN', 100.00, 'GRAM', 44.00, 0.90, 10.20, 0.60, 4.30, true, NULL
         UNION ALL SELECT 'Phalsa', 'Summer phalsa berries', 'FRUITS', 'VEGAN', 100.00, 'GRAM', 72.00, 1.60, 14.60, 0.90, 1.20, true, NULL
         UNION ALL SELECT 'Mangosteen', 'Exotic mangosteen', 'FRUITS', 'VEGAN', 100.00, 'GRAM', 60.00, 0.50, 15.60, 0.40, 1.80, true, NULL
         UNION ALL SELECT 'Grapefruit (Chakotra)', 'Fresh grapefruit', 'FRUITS', 'VEGAN', 100.00, 'GRAM', 42.00, 0.80, 10.70, 0.10, 1.60, true, NULL
         UNION ALL SELECT 'Dates', 'Fresh or soft khajoor', 'FRUITS', 'VEGAN', 100.00, 'GRAM', 277.00, 1.80, 75.00, 0.20, 6.70, true, NULL
         UNION ALL SELECT 'Raisins', 'Kishmish / dried grapes', 'FRUITS', 'VEGAN', 100.00, 'GRAM', 299.00, 3.10, 79.20, 0.50, 3.70, true, NULL
         UNION ALL SELECT 'Apricot (Dried)', 'Khumani / dried apricots', 'FRUITS', 'VEGAN', 100.00, 'GRAM', 241.00, 3.40, 62.60, 0.50, 7.30, true, NULL
         UNION ALL SELECT 'Prunes', 'Dried plums', 'FRUITS', 'VEGAN', 100.00, 'GRAM', 240.00, 2.20, 63.90, 0.40, 7.10, true, NULL
     ) AS seed
WHERE NOT EXISTS (
    SELECT 1 FROM foods f WHERE LOWER(f.name) = LOWER(seed.name)
);