
-- ============================================
-- V4: Create Meals Table
-- ============================================

CREATE TABLE meals (

                       id BIGINT NOT NULL AUTO_INCREMENT,

                       user_id BIGINT NOT NULL,

                       meal_type VARCHAR(20) NOT NULL,

                       meal_date DATE NOT NULL,

                       meal_time TIME,

                       notes VARCHAR(500),

                       created_at DATETIME(6) NOT NULL,

                       updated_at DATETIME(6) NOT NULL,

                       PRIMARY KEY (id),

                       CONSTRAINT fk_meals_user
                           FOREIGN KEY (user_id)
                               REFERENCES users(id)
                               ON DELETE RESTRICT,

                       INDEX idx_meals_user_date (user_id, meal_date)

) ENGINE=InnoDB;


-- ============================================
-- V4: Create Meal Items Table
-- ============================================

CREATE TABLE meal_items (

                            id BIGINT NOT NULL AUTO_INCREMENT,

                            meal_id BIGINT NOT NULL,

                            food_id BIGINT NOT NULL,

                            food_name_snapshot VARCHAR(150) NOT NULL,

                            quantity DECIMAL(10,3) NOT NULL,

                            quantity_unit VARCHAR(20) NOT NULL,

                            nutrition_basis_quantity_snapshot DECIMAL(10,3) NOT NULL,

                            nutrition_basis_unit_snapshot VARCHAR(20) NOT NULL,

                            calories_snapshot DECIMAL(12,4) NOT NULL,

                            protein_snapshot DECIMAL(12,4) NOT NULL,

                            carbohydrates_snapshot DECIMAL(12,4) NOT NULL,

                            fats_snapshot DECIMAL(12,4) NOT NULL,

                            fiber_snapshot DECIMAL(12,4) NOT NULL,

                            created_at DATETIME(6) NOT NULL,

                            PRIMARY KEY (id),

                            CONSTRAINT fk_meal_items_meal
                                FOREIGN KEY (meal_id)
                                    REFERENCES meals(id)
                                    ON DELETE CASCADE,

                            CONSTRAINT fk_meal_items_food
                                FOREIGN KEY (food_id)
                                    REFERENCES foods(id)
                                    ON DELETE RESTRICT,

                            INDEX idx_meal_items_meal_id (meal_id),

                            INDEX idx_meal_items_food_id (food_id)

) ENGINE=InnoDB;
