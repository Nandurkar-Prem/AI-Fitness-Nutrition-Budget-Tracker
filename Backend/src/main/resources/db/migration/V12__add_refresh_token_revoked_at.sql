ALTER TABLE refresh_tokens
    ADD COLUMN revoked_at DATETIME(6) NULL;

CREATE INDEX idx_refresh_token_revoked_at
    ON refresh_tokens(revoked_at);