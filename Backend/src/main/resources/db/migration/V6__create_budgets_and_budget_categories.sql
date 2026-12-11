
-- =====================================================
-- V6: Create Budgets and Budget Categories
-- =====================================================


-- =====================================================
-- 1. BUDGETS TABLE
-- =====================================================

CREATE TABLE budgets (

                         id BIGINT NOT NULL AUTO_INCREMENT,

                         user_id BIGINT NOT NULL,

                         name VARCHAR(100) NOT NULL,

                         description VARCHAR(500),

                         total_amount DECIMAL(12, 2) NOT NULL,

                         currency VARCHAR(3) NOT NULL,

                         budget_period VARCHAR(20) NOT NULL,

                         start_date DATE NOT NULL,

                         end_date DATE NOT NULL,

                         active BOOLEAN NOT NULL DEFAULT TRUE,

                         created_at DATETIME(6) NOT NULL,

                         updated_at DATETIME(6) NOT NULL,

                         CONSTRAINT pk_budgets
                             PRIMARY KEY (id),

                         CONSTRAINT fk_budget_user
                             FOREIGN KEY (user_id)
                                 REFERENCES users(id),

                         CONSTRAINT chk_budget_total_amount
                             CHECK (total_amount > 0),

                         CONSTRAINT chk_budget_dates
                             CHECK (start_date <= end_date)

);


-- =====================================================
-- 2. BUDGET CATEGORIES TABLE
-- =====================================================

CREATE TABLE budget_categories (

                                   id BIGINT NOT NULL AUTO_INCREMENT,

                                   budget_id BIGINT NOT NULL,

                                   category VARCHAR(40) NOT NULL,

                                   allocated_amount DECIMAL(12, 2) NOT NULL,

                                   created_at DATETIME(6) NOT NULL,

                                   updated_at DATETIME(6) NOT NULL,

                                   CONSTRAINT pk_budget_categories
                                       PRIMARY KEY (id),

                                   CONSTRAINT fk_budget_category_budget
                                       FOREIGN KEY (budget_id)
                                           REFERENCES budgets(id)
                                           ON DELETE CASCADE,

                                   CONSTRAINT uk_budget_category
                                       UNIQUE (budget_id, category),

                                   CONSTRAINT chk_category_allocated_amount
                                       CHECK (allocated_amount > 0)

);


-- =====================================================
-- 3. INDEXES
-- =====================================================

CREATE INDEX idx_budgets_user_id
    ON budgets(user_id);

CREATE INDEX idx_budgets_start_date
    ON budgets(start_date);

CREATE INDEX idx_budgets_end_date
    ON budgets(end_date);

CREATE INDEX idx_budget_categories_budget_id
    ON budget_categories(budget_id);
