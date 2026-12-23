-- V21__seed_india_meat.sql
-- Seeds staple Indian and international poultry, meat, and egg items (ballpark reference macros).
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
         SELECT 'Chicken Breast (Boneless, Raw)' AS name, 'Lean skinless chicken breast (raw basis)' AS description, 'MEAT' AS category, 'NON_VEGETARIAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 120.00 AS calories, 22.50 AS protein, 0.00 AS carbohydrates, 2.60 AS fats, 0.00 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Chicken Thigh (Boneless, Raw)', 'Skinless chicken thigh meat (raw basis)' AS description, 'MEAT' AS category, 'NON_VEGETARIAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 177.00 AS calories, 20.00 AS protein, 0.00 AS carbohydrates, 10.20 AS fats, 0.00 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Chicken Drumstick / Leg (With Bone, Raw)', 'Raw chicken leg piece (approx. edible portion basis)' AS description, 'MEAT' AS category, 'NON_VEGETARIAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 172.00 AS calories, 18.30 AS protein, 0.00 AS carbohydrates, 10.40 AS fats, 0.00 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Chicken Mince / Keema (Raw)', 'Ground chicken meat (raw basis)' AS description, 'MEAT' AS category, 'NON_VEGETARIAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 143.00 AS calories, 19.50 AS protein, 0.00 AS carbohydrates, 6.70 AS fats, 0.00 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Mutton / Goat Meat (Curry Cut, Raw)', 'Bone-in goat meat (edible-portion reference)' AS description, 'MEAT' AS category, 'NON_VEGETARIAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 143.00 AS calories, 20.60 AS protein, 0.00 AS carbohydrates, 6.20 AS fats, 0.00 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Mutton / Goat Keema (Raw)', 'Ground goat/lamb meat (raw basis)' AS description, 'MEAT' AS category, 'NON_VEGETARIAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 210.00 AS calories, 18.50 AS protein, 0.00 AS carbohydrates, 14.50 AS fats, 0.00 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Lamb Shoulder / Chops (Raw)', 'Higher-fat lamb cut (raw basis)' AS description, 'MEAT' AS category, 'NON_VEGETARIAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 250.00 AS calories, 17.50 AS protein, 0.00 AS carbohydrates, 19.50 AS fats, 0.00 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Turkey Breast (Boneless, Raw)', 'Lean poultry alternative (raw basis)' AS description, 'MEAT' AS category, 'NON_VEGETARIAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 114.00 AS calories, 23.60 AS protein, 0.00 AS carbohydrates, 1.50 AS fats, 0.00 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Duck Meat (Raw)', 'Rich poultry cut (raw basis)' AS description, 'MEAT' AS category, 'NON_VEGETARIAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 337.00 AS calories, 18.30 AS protein, 0.00 AS carbohydrates, 28.40 AS fats, 0.00 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Pork Tenderloin (Raw)', 'Lean pork cut (raw basis)' AS description, 'MEAT' AS category, 'NON_VEGETARIAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 143.00 AS calories, 21.40 AS protein, 0.00 AS carbohydrates, 5.70 AS fats, 0.00 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Whole Egg (Boiled)', 'Large hard-boiled egg' AS description, 'MEAT' AS category, 'EGGETARIAN' AS dietary_type, 1.00 AS nutrition_basis_quantity, 'PIECE' AS nutrition_basis_unit, 78.00 AS calories, 6.30 AS protein, 0.60 AS carbohydrates, 5.30 AS fats, 0.00 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Whole Egg (Raw)', 'Large raw egg' AS description, 'MEAT' AS category, 'EGGETARIAN' AS dietary_type, 1.00 AS nutrition_basis_quantity, 'PIECE' AS nutrition_basis_unit, 72.00 AS calories, 6.30 AS protein, 0.40 AS carbohydrates, 4.80 AS fats, 0.00 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Egg White', 'Single large egg white' AS description, 'MEAT' AS category, 'EGGETARIAN' AS dietary_type, 1.00 AS nutrition_basis_quantity, 'PIECE' AS nutrition_basis_unit, 17.00 AS calories, 3.60 AS protein, 0.20 AS carbohydrates, 0.10 AS fats, 0.00 AS fiber, true AS active, NULL AS image_url
     ) AS seed
WHERE NOT EXISTS (
    SELECT 1 FROM foods f WHERE LOWER(f.name) = LOWER(seed.name)
);