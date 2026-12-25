-- Website texts and pictures edited in Admin › Website content. One row per edited section ("home.hero"); the original
-- wording lives in the frontend (src/content), so a missing row means "not edited" and deleting one restores the original.
CREATE TABLE site_content (
    key         text PRIMARY KEY CHECK (key ~ '^[a-z][a-z0-9-]*(\.[A-Za-z0-9-]+)+$' AND length(key) <= 80),
    value       jsonb NOT NULL CHECK (jsonb_typeof(value) = 'object'),
    created_at  timestamptz NOT NULL DEFAULT date_trunc('milliseconds', now()),
    updated_at  timestamptz NOT NULL DEFAULT date_trunc('milliseconds', now())
);
CREATE TRIGGER site_content_updated_at BEFORE UPDATE ON site_content FOR EACH ROW EXECUTE FUNCTION set_updated_at();
