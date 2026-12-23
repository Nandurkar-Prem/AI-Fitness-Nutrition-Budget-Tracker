-- V20__seed_india_dairy.sql
-- Seeds staple Indian and international dairy products (ballpark reference macros).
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
         SELECT 'Full Cream Milk' AS name, 'Whole cow or buffalo milk (~6% fat)' AS description, 'DAIRY' AS category, 'VEGETARIAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'MILLILITER' AS nutrition_basis_unit, 88.00 AS calories, 3.60 AS protein, 4.90 AS carbohydrates, 6.00 AS fats, 0.00 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Toned Milk', 'Standard toned milk (~3% fat)' AS description, 'DAIRY' AS category, 'VEGETARIAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'MILLILITER' AS nutrition_basis_unit, 58.00 AS calories, 3.00 AS protein, 4.80 AS carbohydrates, 3.00 AS fats, 0.00 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Double Toned Milk', 'Low-fat dairy milk (~1.5% fat)' AS description, 'DAIRY' AS category, 'VEGETARIAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'MILLILITER' AS nutrition_basis_unit, 46.00 AS calories, 3.10 AS protein, 5.00 AS carbohydrates, 1.50 AS fats, 0.00 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Skim Milk', 'Fat-free or ~0.1% fat milk' AS description, 'DAIRY' AS category, 'VEGETARIAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'MILLILITER' AS nutrition_basis_unit, 35.00 AS calories, 3.40 AS protein, 5.00 AS carbohydrates, 0.10 AS fats, 0.00 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Buffalo Milk (Raw/Whole)', 'Rich Indian buffalo milk' AS description, 'DAIRY' AS category, 'VEGETARIAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'MILLILITER' AS nutrition_basis_unit, 97.00 AS calories, 3.80 AS protein, 5.20 AS carbohydrates, 6.90 AS fats, 0.00 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Buttermilk (Chaas - Plain)', 'Spiced or diluted curd drink' AS description, 'DAIRY' AS category, 'VEGETARIAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'MILLILITER' AS nutrition_basis_unit, 22.00 AS calories, 1.10 AS protein, 2.20 AS carbohydrates, 0.90 AS fats, 0.00 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Paneer (Standard)', 'Fresh Indian cottage cheese block' AS description, 'DAIRY' AS category, 'VEGETARIAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 265.00 AS calories, 18.30 AS protein, 1.20 AS carbohydrates, 20.80 AS fats, 0.00 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Low-Fat Paneer', 'Reduced-fat Indian cottage cheese' AS description, 'DAIRY' AS category, 'VEGETARIAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 175.00 AS calories, 21.00 AS protein, 2.00 AS carbohydrates, 9.00 AS fats, 0.00 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Curd / Dahi (Whole Milk)', 'Set yogurt from whole milk' AS description, 'DAIRY' AS category, 'VEGETARIAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 61.00 AS calories, 3.50 AS protein, 4.70 AS carbohydrates, 3.30 AS fats, 0.00 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Low-Fat Curd / Dahi', 'Toned or low-fat set curd' AS description, 'DAIRY' AS category, 'VEGETARIAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 48.00 AS calories, 3.80 AS protein, 5.20 AS carbohydrates, 1.20 AS fats, 0.00 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Greek Yogurt (Plain Unsweetened)', 'Strained high-protein yogurt' AS description, 'DAIRY' AS category, 'VEGETARIAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 73.00 AS calories, 9.90 AS protein, 3.90 AS carbohydrates, 1.90 AS fats, 0.00 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Hung Curd (Chakka)', 'Traditional strained Indian curd' AS description, 'DAIRY' AS category, 'VEGETARIAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 115.00 AS calories, 8.50 AS protein, 4.50 AS carbohydrates, 7.00 AS fats, 0.00 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Ghee (Clarified Butter)', 'Cow or buffalo desi ghee' AS description, 'DAIRY' AS category, 'VEGETARIAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 900.00 AS calories, 0.00 AS protein, 0.00 AS carbohydrates, 99.80 AS fats, 0.00 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Salted Butter', 'Table butter (e.g., Amul/Nutralite dairy style)' AS description, 'DAIRY' AS category, 'VEGETARIAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 717.00 AS calories, 0.90 AS protein, 0.10 AS carbohydrates, 81.10 AS fats, 0.00 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Processed Cheese Slice', 'Standard sandwich cheese slice' AS description, 'DAIRY' AS category, 'VEGETARIAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 320.00 AS calories, 18.00 AS protein, 4.00 AS carbohydrates, 26.00 AS fats, 0.00 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Mozzarella Cheese', 'Shredded or block pizza cheese' AS description, 'DAIRY' AS category, 'VEGETARIAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 280.00 AS calories, 27.50 AS protein, 3.10 AS carbohydrates, 17.10 AS fats, 0.00 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Khoya / Mawa', 'Reduced milk solids for sweets/gravies' AS description, 'DAIRY' AS category, 'VEGETARIAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 330.00 AS calories, 14.00 AS protein, 20.00 AS carbohydrates, 21.00 AS fats, 0.00 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Skimmed Milk Powder', 'Dry dairy milk powder' AS description, 'DAIRY' AS category, 'VEGETARIAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 362.00 AS calories, 36.20 AS protein, 52.00 AS carbohydrates, 0.80 AS fats, 0.00 AS fiber, true AS active, NULL AS image_url
     ) AS seed
WHERE NOT EXISTS (
    SELECT 1 FROM foods f WHERE LOWER(f.name) = LOWER(seed.name)
);