-- V18__seed_india_grains.sql
-- Lean core set of Indian and international grains/cereals (dry/ingredient basis per 100g).
-- Excludes maida, rava/sooji, oats (already in DB), poha (planned for PREPARED_MEALS), and cornflour.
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
         SELECT 'White Rice (Raw)' AS name, 'Short or medium grain milled rice (dry basis)' AS description, 'GRAINS' AS category, 'VEGAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 365.00 AS calories, 7.10 AS protein, 80.00 AS carbohydrates, 0.70 AS fats, 1.30 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Basmati Rice (Raw)', 'Aged long-grain aromatic rice (dry basis)', 'GRAINS' AS category, 'VEGAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 356.00 AS calories, 7.50 AS protein, 78.00 AS carbohydrates, 0.60 AS fats, 1.40 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Brown Rice (Raw)', 'Whole-grain unpolished rice (dry basis)', 'GRAINS' AS category, 'VEGAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 370.00 AS calories, 7.90 AS protein, 77.20 AS carbohydrates, 2.90 AS fats, 3.50 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Parboiled / Boiled Rice (Raw)', 'Ukda chawal / parboiled rice (dry basis)', 'GRAINS' AS category, 'VEGAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 368.00 AS calories, 7.20 AS protein, 79.50 AS carbohydrates, 0.80 AS fats, 1.60 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Whole Wheat Atta', 'Stone-ground chakki atta (dry basis)', 'GRAINS' AS category, 'VEGAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 341.00 AS calories, 11.80 AS protein, 72.00 AS carbohydrates, 1.70 AS fats, 11.50 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Murmura (Puffed Rice)', 'Salted puffed rice for bhel or snacks', 'GRAINS' AS category, 'VEGAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 402.00 AS calories, 6.30 AS protein, 89.80 AS carbohydrates, 0.50 AS fats, 1.70 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Dalia (Broken Wheat)', 'Cracked wheat for savoury or sweet porridge', 'GRAINS' AS category, 'VEGAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 342.00 AS calories, 12.30 AS protein, 75.90 AS carbohydrates, 1.30 AS fats, 12.50 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Jowar (Sorghum)', 'Whole sorghum grain or jowar flour', 'GRAINS' AS category, 'VEGAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 329.00 AS calories, 10.40 AS protein, 72.60 AS carbohydrates, 1.90 AS fats, 9.70 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Bajra (Pearl Millet)', 'Whole pearl millet or bajra flour', 'GRAINS' AS category, 'VEGAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 361.00 AS calories, 11.60 AS protein, 67.50 AS carbohydrates, 5.00 AS fats, 11.50 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Ragi (Finger Millet)', 'Nachni / finger millet grain or flour', 'GRAINS' AS category, 'VEGAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 328.00 AS calories, 7.30 AS protein, 72.00 AS carbohydrates, 1.30 AS fats, 11.20 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Foxtail Millet (Kangni)', 'Siridhanya / foxtail millet', 'GRAINS' AS category, 'VEGAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 351.00 AS calories, 12.30 AS protein, 60.90 AS carbohydrates, 4.30 AS fats, 8.00 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Barnyard Millet (Bhagar / Sama)', 'Vrat / fasting millet grain', 'GRAINS' AS category, 'VEGAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 307.00 AS calories, 6.20 AS protein, 65.50 AS carbohydrates, 2.20 AS fats, 9.80 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Makki (Cornmeal / Maize Flour)', 'Yellow maize flour for makki ki roti', 'GRAINS' AS category, 'VEGAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 361.00 AS calories, 6.90 AS protein, 76.90 AS carbohydrates, 3.90 AS fats, 7.30 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Barley (Jau)', 'Whole or pearled barley', 'GRAINS' AS category, 'VEGAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 354.00 AS calories, 12.50 AS protein, 73.50 AS carbohydrates, 2.30 AS fats, 17.30 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Quinoa (Dry)', 'Whole grain quinoa', 'GRAINS' AS category, 'VEGAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 368.00 AS calories, 14.10 AS protein, 64.20 AS carbohydrates, 6.10 AS fats, 7.00 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Buckwheat (Kuttu)', 'Pseudocereal flour/groats for fasting', 'GRAINS' AS category, 'VEGAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 343.00 AS calories, 13.30 AS protein, 71.50 AS carbohydrates, 3.40 AS fats, 10.00 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Amaranth (Rajgira / Ramdana)', 'Whole grain or popped amaranth', 'GRAINS' AS category, 'VEGAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 371.00 AS calories, 13.60 AS protein, 65.30 AS carbohydrates, 7.00 AS fats, 6.70 AS fiber, true AS active, NULL AS image_url
     ) AS seed
WHERE NOT EXISTS (
    SELECT 1 FROM foods f WHERE LOWER(f.name) = LOWER(seed.name)
);