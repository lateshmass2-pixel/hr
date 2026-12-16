-- =============================================================================
-- 010: Project Card Metadata Fields on `org_projects`
-- =============================================================================
-- Stores real project display fields entered at creation time:
-- client/owner name, cover image URL, category tags, primary tool/stack,
-- and budget range. All columns are nullable/defaulted and idempotent.
-- =============================================================================

ALTER TABLE org_projects
  ADD COLUMN IF NOT EXISTS client_name TEXT;

ALTER TABLE org_projects
  ADD COLUMN IF NOT EXISTS cover_image_url TEXT;

ALTER TABLE org_projects
  ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}';

ALTER TABLE org_projects
  ADD COLUMN IF NOT EXISTS tools TEXT;

ALTER TABLE org_projects
  ADD COLUMN IF NOT EXISTS budget TEXT;

UPDATE org_projects SET tags = '{}' WHERE tags IS NULL;

ALTER TABLE org_projects
  ALTER COLUMN tags SET DEFAULT '{}';
