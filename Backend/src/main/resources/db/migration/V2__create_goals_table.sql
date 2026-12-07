
CREATE TABLE goals (
                       id BIGINT NOT NULL AUTO_INCREMENT,
                       user_id BIGINT NOT NULL,

                       goal_type ENUM(
        'WEIGHT_LOSS',
        'WEIGHT_GAIN',
        'MUSCLE_GAIN',
        'MAINTAIN_WEIGHT',
        'GENERAL_FITNESS'
    ) NOT NULL,

                       target_weight DECIMAL(5,2),
                       target_calories INT,
                       target_protein DECIMAL(6,2),
                       target_date DATE,

                       status ENUM(
        'ACTIVE',
        'COMPLETED',
        'CANCELLED'
    ) NOT NULL,

                       created_at DATETIME(6) NOT NULL,
                       updated_at DATETIME(6) NOT NULL,

                       PRIMARY KEY (id),

                       INDEX idx_goals_user_id (user_id),

                       CONSTRAINT fk_goals_user
                           FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB;
