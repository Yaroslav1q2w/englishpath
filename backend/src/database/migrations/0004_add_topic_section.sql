-- The default only fills the existing topics: a new topic must name its section.
ALTER TABLE topics ADD COLUMN section text NOT NULL DEFAULT 'topics'
  CHECK (section IN ('topics', 'basics'));

ALTER TABLE topics ALTER COLUMN section DROP DEFAULT;
