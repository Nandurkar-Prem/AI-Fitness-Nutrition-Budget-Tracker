
CREATE TABLE users (
                       id BIGINT NOT NULL AUTO_INCREMENT,
                       created_at DATETIME(6),
                       email VARCHAR(255),
                       name VARCHAR(255),
                       password VARCHAR(255),
                       updated_at DATETIME(6),
                       PRIMARY KEY (id)
) ENGINE=InnoDB;

CREATE TABLE user_profiles (
                               id BIGINT NOT NULL AUTO_INCREMENT,
                               activity_level ENUM(
        'EXTREMELY_ACTIVE',
        'LIGHTLY_ACTIVE',
        'MODERATELY_ACTIVE',
        'SEDENTARY',
        'VERY_ACTIVE'
    ),
                               age INT,
                               created_at DATETIME(6),
                               diet_type ENUM(
        'EGGETARIAN',
        'NON_VEGETARIAN',
        'VEGAN',
        'VEGETARIAN'
    ),
                               fitness_goal ENUM(
        'MAINTAIN_WEIGHT',
        'MUSCLE_GAIN',
        'WEIGHT_LOSS'
    ),
                               gender ENUM('FEMALE', 'MALE', 'OTHER'),
                               height DOUBLE,
                               updated_at DATETIME(6),
                               weight DOUBLE,
                               user_id BIGINT NOT NULL,
                               PRIMARY KEY (id),
                               CONSTRAINT uk_user_profiles_user_id UNIQUE (user_id),
                               CONSTRAINT fk_user_profiles_user
                                   FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB;
