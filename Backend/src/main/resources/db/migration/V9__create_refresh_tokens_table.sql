
CREATE TABLE refresh_tokens (
                                id BIGINT NOT NULL AUTO_INCREMENT,

                                token_hash VARCHAR(64) NOT NULL,

                                user_id BIGINT NOT NULL,

                                expiry_date DATETIME(6) NOT NULL,

                                revoked BOOLEAN NOT NULL DEFAULT FALSE,

                                created_at DATETIME(6) NOT NULL,

                                PRIMARY KEY (id),

                                CONSTRAINT uk_refresh_tokens_token_hash
                                    UNIQUE (token_hash),

                                CONSTRAINT fk_refresh_tokens_user
                                    FOREIGN KEY (user_id)
                                        REFERENCES users(id)
                                        ON DELETE CASCADE,

                                INDEX idx_refresh_token_user_id (user_id),

                                INDEX idx_refresh_token_expiry (expiry_date)
);
