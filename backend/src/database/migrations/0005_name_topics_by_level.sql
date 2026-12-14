CREATE TABLE topic_levels (
  topic_id text NOT NULL REFERENCES topics (id) ON DELETE CASCADE,
  level    text NOT NULL REFERENCES levels (code),
  name     text NOT NULL,
  PRIMARY KEY (topic_id, level),
  UNIQUE (level, name)
);

INSERT INTO topic_levels (topic_id, level, name)
SELECT DISTINCT topics.id, words.level, topics.name
FROM topics
JOIN word_topics ON word_topics.topic_id = topics.id
JOIN words ON words.id = word_topics.word_id
WHERE words.level IS NOT NULL;

ALTER TABLE topics DROP COLUMN name;

-- The default only fills the existing topics: the next import sets the real order.
ALTER TABLE topics ADD COLUMN position smallint NOT NULL DEFAULT 1 CHECK (position > 0);

ALTER TABLE topics ALTER COLUMN position DROP DEFAULT;
