
ALTER TABLE refresh_tokens
    ADD COLUMN family_id VARCHAR(36) NULL,
    ADD COLUMN replaced_by_token_id BIGINT NULL;

CREATE INDEX idx_refresh_token_family_id
    ON refresh_tokens(family_id);

ALTER TABLE refresh_tokens
    ADD CONSTRAINT fk_refresh_token_replaced_by
        FOREIGN KEY (replaced_by_token_id)
            REFERENCES refresh_tokens(id)
            ON DELETE SET NULL;
