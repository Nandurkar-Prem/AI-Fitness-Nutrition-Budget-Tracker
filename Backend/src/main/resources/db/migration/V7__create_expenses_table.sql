CREATE TABLE expenses (
                          id BIGINT NOT NULL AUTO_INCREMENT,
                          user_id BIGINT NOT NULL,
                          budget_id BIGINT NULL,

                          category VARCHAR(40) NOT NULL,
                          title VARCHAR(150) NOT NULL,
                          description VARCHAR(500),

                          amount DECIMAL(12, 2) NOT NULL,
                          currency VARCHAR(3) NOT NULL,
                          expense_date DATE NOT NULL,

                          merchant VARCHAR(150),
                          payment_method VARCHAR(30),

                          created_at DATETIME(6) NOT NULL,
                          updated_at DATETIME(6) NOT NULL,

                          CONSTRAINT pk_expenses PRIMARY KEY (id),

                          CONSTRAINT fk_expense_user
                              FOREIGN KEY (user_id) REFERENCES users(id),

                          CONSTRAINT fk_expense_budget
                              FOREIGN KEY (budget_id) REFERENCES budgets(id)
                                  ON DELETE RESTRICT,

                          CONSTRAINT chk_expense_amount
                              CHECK (amount > 0)
);

CREATE INDEX idx_expenses_user_date
    ON expenses(user_id, expense_date);

CREATE INDEX idx_expenses_user_category
    ON expenses(user_id, category);

CREATE INDEX idx_expenses_budget_id
    ON expenses(budget_id);