ALTER TABLE refresh_tokens
    ADD COLUMN session_started_at TIMESTAMP NULL;

UPDATE refresh_tokens
SET session_started_at = COALESCE(created_at, CURRENT_TIMESTAMP)
WHERE session_started_at IS NULL;

ALTER TABLE refresh_tokens
    MODIFY COLUMN session_started_at TIMESTAMP NOT NULL;