
CREATE TABLE foods (
                       id BIGINT NOT NULL AUTO_INCREMENT,

                       name VARCHAR(150) NOT NULL,
                       description VARCHAR(500),

                       category VARCHAR(50) NOT NULL,

                       nutrition_basis_quantity DECIMAL(10,2) NOT NULL,
                       nutrition_basis_unit VARCHAR(20) NOT NULL,

                       calories DECIMAL(10,2) NOT NULL,
                       protein DECIMAL(10,2) NOT NULL,
                       carbohydrates DECIMAL(10,2) NOT NULL,
                       fats DECIMAL(10,2) NOT NULL,
                       fiber DECIMAL(10,2) NOT NULL,

                       dietary_type VARCHAR(30) NOT NULL,

                       active BOOLEAN NOT NULL DEFAULT TRUE,

                       created_at DATETIME(6) NOT NULL,
                       updated_at DATETIME(6) NOT NULL,

                       PRIMARY KEY (id)
) ENGINE=InnoDB;
