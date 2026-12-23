-- V17__seed_india_vegetables.sql
-- Lean core set of Indian household vegetables (raw/ingredient basis).
-- Aromatics/herbs (ginger, garlic, curry leaves) are omitted to keep search clean.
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
         SELECT 'Potato (Raw)' AS name, 'Fresh potatoes (ingredient basis)' AS description, 'VEGETABLES' AS category, 'VEGAN' AS dietary_type, 100.00 AS nutrition_basis_quantity, 'GRAM' AS nutrition_basis_unit, 77.00 AS calories, 2.00 AS protein, 17.50 AS carbohydrates, 0.10 AS fats, 2.20 AS fiber, true AS active, NULL AS image_url
         UNION ALL SELECT 'Sweet Potato (Raw)', 'Shakarkandi (ingredient basis)', 'VEGETABLES', 'VEGAN', 100.00, 'GRAM', 86.00, 1.60, 20.10, 0.10, 3.00, true, NULL
         UNION ALL SELECT 'Onion (Raw)', 'Red or white cooking onions', 'VEGETABLES', 'VEGAN', 100.00, 'GRAM', 40.00, 1.10, 9.30, 0.10, 1.70, true, NULL
         UNION ALL SELECT 'Tomato (Raw)', 'Fresh tomatoes', 'VEGETABLES', 'VEGAN', 100.00, 'GRAM', 18.00, 0.90, 3.90, 0.20, 1.20, true, NULL
         UNION ALL SELECT 'Cauliflower (Raw)', 'Phool gobhi florets', 'VEGETABLES', 'VEGAN', 100.00, 'GRAM', 25.00, 1.90, 5.00, 0.30, 2.00, true, NULL
         UNION ALL SELECT 'Broccoli (Raw)', 'Fresh broccoli florets', 'VEGETABLES', 'VEGAN', 100.00, 'GRAM', 34.00, 2.80, 6.60, 0.40, 2.60, true, NULL
         UNION ALL SELECT 'Cabbage (Raw)', 'Patta gobhi', 'VEGETABLES', 'VEGAN', 100.00, 'GRAM', 25.00, 1.30, 5.80, 0.10, 2.50, true, NULL
         UNION ALL SELECT 'Spinach (Raw)', 'Palak leaves', 'VEGETABLES', 'VEGAN', 100.00, 'GRAM', 23.00, 2.90, 3.60, 0.40, 2.20, true, NULL
         UNION ALL SELECT 'Fenugreek Leaves (Raw)', 'Methi saag', 'VEGETABLES', 'VEGAN', 100.00, 'GRAM', 49.00, 4.40, 6.00, 0.90, 4.90, true, NULL
         UNION ALL SELECT 'Okra (Raw)', 'Bhindi / ladyfinger', 'VEGETABLES', 'VEGAN', 100.00, 'GRAM', 33.00, 1.90, 7.50, 0.20, 3.20, true, NULL
         UNION ALL SELECT 'Brinjal (Raw)', 'Baingan / eggplant', 'VEGETABLES', 'VEGAN', 100.00, 'GRAM', 25.00, 1.00, 5.90, 0.20, 3.00, true, NULL
         UNION ALL SELECT 'Bottle Gourd (Raw)', 'Lauki / doodhi', 'VEGETABLES', 'VEGAN', 100.00, 'GRAM', 15.00, 0.60, 3.40, 0.10, 0.50, true, NULL
         UNION ALL SELECT 'Bitter Gourd (Raw)', 'Karela', 'VEGETABLES', 'VEGAN', 100.00, 'GRAM', 17.00, 1.00, 3.70, 0.20, 2.80, true, NULL
         UNION ALL SELECT 'Ridge Gourd (Raw)', 'Turai / tori', 'VEGETABLES', 'VEGAN', 100.00, 'GRAM', 20.00, 1.20, 4.40, 0.20, 1.00, true, NULL
         UNION ALL SELECT 'Pumpkin (Raw)', 'Kaddu', 'VEGETABLES', 'VEGAN', 100.00, 'GRAM', 26.00, 1.00, 6.50, 0.10, 0.50, true, NULL
         UNION ALL SELECT 'Green Peas (Raw)', 'Matar (fresh or frozen)', 'VEGETABLES', 'VEGAN', 100.00, 'GRAM', 81.00, 5.40, 14.50, 0.40, 5.10, true, NULL
         UNION ALL SELECT 'French Beans (Raw)', 'Farash bean', 'VEGETABLES', 'VEGAN', 100.00, 'GRAM', 31.00, 1.80, 7.00, 0.20, 2.70, true, NULL
         UNION ALL SELECT 'Carrot (Raw)', 'Gajar', 'VEGETABLES', 'VEGAN', 100.00, 'GRAM', 41.00, 0.90, 9.60, 0.20, 2.80, true, NULL
         UNION ALL SELECT 'Radish (Raw)', 'Mooli', 'VEGETABLES', 'VEGAN', 100.00, 'GRAM', 16.00, 0.70, 3.40, 0.10, 1.60, true, NULL
         UNION ALL SELECT 'Beetroot (Raw)', 'Chukandar', 'VEGETABLES', 'VEGAN', 100.00, 'GRAM', 43.00, 1.60, 9.60, 0.20, 2.80, true, NULL
         UNION ALL SELECT 'Cucumber (Raw)', 'Kheera', 'VEGETABLES', 'VEGAN', 100.00, 'GRAM', 15.00, 0.70, 3.60, 0.10, 0.50, true, NULL
         UNION ALL SELECT 'Capsicum (Raw)', 'Green, yellow, or red bell pepper', 'VEGETABLES', 'VEGAN', 100.00, 'GRAM', 26.00, 1.00, 6.00, 0.30, 2.10, true, NULL
         UNION ALL SELECT 'Button Mushroom (Raw)', 'Fresh white mushrooms', 'VEGETABLES', 'VEGAN', 100.00, 'GRAM', 22.00, 3.10, 3.30, 0.30, 1.00, true, NULL
         UNION ALL SELECT 'Raw Jackfruit (Kathal)', 'Green vegetable jackfruit', 'VEGETABLES', 'VEGAN', 100.00, 'GRAM', 94.00, 1.50, 24.00, 0.30, 1.50, true, NULL
         UNION ALL SELECT 'Sweet Corn (Cob)', 'Whole boiled or roasted bhutta', 'VEGETABLES', 'VEGAN', 1.00, 'PIECE', 96.00, 3.40, 21.00, 1.50, 2.40, true, NULL
     ) AS seed
WHERE NOT EXISTS (
    SELECT 1 FROM foods f WHERE LOWER(f.name) = LOWER(seed.name)
);