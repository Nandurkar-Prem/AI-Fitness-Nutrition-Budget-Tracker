-- V19__seed_india_legumes.sql
-- Seeds staple Indian dals, lentils, beans, and pulses (dry/ingredient basis per 100g).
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
         SELECT 'Toor Dal (Pigeon Pea - Dry)' AS name, 'Arhar dal / split pigeon peas (dry basis)' AS description, 'LEGUMES' AS category, 'VEGAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 343.00 AS calories, 21.70 AS protein, 62.80 AS carbohydrates, 1.50 AS fats, 15.00 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Moong Dal (Split Yellow - Dry)', 'Husked split green gram (dry basis)', 'LEGUMES' AS category, 'VEGAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 347.00 AS calories, 23.90 AS protein, 62.60 AS carbohydrates, 1.20 AS fats, 16.30 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Whole Moong (Sabut Moong - Dry)', 'Whole green gram beans (dry basis)', 'LEGUMES' AS category, 'VEGAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 347.00 AS calories, 23.90 AS protein, 62.60 AS carbohydrates, 1.20 AS fats, 16.30 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Chana Dal (Split Bengal Gram - Dry)', 'Split husked chickpeas (dry basis)', 'LEGUMES' AS category, 'VEGAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 364.00 AS calories, 20.10 AS protein, 61.10 AS carbohydrates, 5.30 AS fats, 10.80 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Kabuli Chana (White Chickpeas - Dry)', 'Garbanzo beans for chole/hummus (dry basis)', 'LEGUMES' AS category, 'VEGAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 364.00 AS calories, 19.30 AS protein, 60.70 AS carbohydrates, 6.00 AS fats, 17.40 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Kala Chana (Black Chickpeas - Dry)', 'Desi brown/black chickpeas (dry basis)', 'LEGUMES' AS category, 'VEGAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 360.00 AS calories, 17.80 AS protein, 60.90 AS carbohydrates, 5.20 AS fats, 15.20 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Rajma (Red Kidney Beans - Dry)', 'Whole kidney beans (dry basis)', 'LEGUMES' AS category, 'VEGAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 333.00 AS calories, 23.60 AS protein, 60.00 AS carbohydrates, 0.80 AS fats, 24.90 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Masoor Dal (Red Lentils - Dry)', 'Split red/orange lentils (dry basis)', 'LEGUMES' AS category, 'VEGAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 352.00 AS calories, 24.60 AS protein, 63.10 AS carbohydrates, 1.10 AS fats, 10.70 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Whole Masoor (Sabut Masoor - Dry)', 'Brown/whole lentils (dry basis)', 'LEGUMES' AS category, 'VEGAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 353.00 AS calories, 25.80 AS protein, 60.10 AS carbohydrates, 1.10 AS fats, 30.50 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Urad Dal (Split Black/White - Dry)', 'Black gram dal for idli/dosa/dal (dry basis)', 'LEGUMES' AS category, 'VEGAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 341.00 AS calories, 25.20 AS protein, 59.00 AS carbohydrates, 1.60 AS fats, 18.30 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Whole Urad (Sabut Urad - Dry)', 'Whole black gram for dal makhani (dry basis)', 'LEGUMES' AS category, 'VEGAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 341.00 AS calories, 25.20 AS protein, 59.00 AS carbohydrates, 1.60 AS fats, 18.30 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Lobhia (Black-Eyed Peas - Dry)', 'Chawli / cowpeas (dry basis)', 'LEGUMES' AS category, 'VEGAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 336.00 AS calories, 23.50 AS protein, 60.00 AS carbohydrates, 1.30 AS fats, 10.60 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Horse Gram (Kulthi - Dry)', 'South Indian horse gram (dry basis)', 'LEGUMES' AS category, 'VEGAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 321.00 AS calories, 22.00 AS protein, 57.20 AS carbohydrates, 0.50 AS fats, 5.30 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Matki (Moth Beans - Dry)', 'Sproutable moth beans for usal/misal (dry basis)', 'LEGUMES' AS category, 'VEGAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 343.00 AS calories, 23.60 AS protein, 61.50 AS carbohydrates, 1.60 AS fats, 15.00 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Soybeans (Whole - Dry)', 'High-protein whole soy beans (dry basis)', 'LEGUMES' AS category, 'VEGAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 446.00 AS calories, 36.50 AS protein, 30.20 AS carbohydrates, 19.90 AS fats, 9.30 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Soya Chunks (Nutrela - Dry)', 'Textured defatted soy chunks (dry basis)', 'LEGUMES' AS category, 'VEGAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 345.00 AS calories, 52.00 AS protein, 33.00 AS carbohydrates, 0.50 AS fats, 13.00 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Besan (Chickpea Flour)', 'Gram flour for chilla, pakora, and kadhi', 'LEGUMES' AS category, 'VEGAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 387.00 AS calories, 22.40 AS protein, 57.80 AS carbohydrates, 6.70 AS fats, 10.80 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Tofu (Firm)', 'Soybean curd block (pressed)', 'LEGUMES' AS category, 'VEGAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 144.00 AS calories, 17.30 AS protein, 3.50 AS carbohydrates, 8.70 AS fats, 2.30 AS fiber, true AS active, NULL AS image_url
     ) AS seed
WHERE NOT EXISTS (
    SELECT 1 FROM foods f WHERE LOWER(f.name) = LOWER(seed.name)
);