ALTER TABLE topic_levels ADD COLUMN position smallint CHECK (position > 0);

-- Keeps the old order until the next import sets the order of each level.
UPDATE topic_levels
SET position = ordered.position
FROM (
  SELECT
    topic_levels.topic_id,
    topic_levels.level,
    row_number() OVER (
      PARTITION BY topic_levels.level ORDER BY topics.position, topics.id
    ) AS position
  FROM topic_levels
  JOIN topics ON topics.id = topic_levels.topic_id
) AS ordered
WHERE ordered.topic_id = topic_levels.topic_id
  AND ordered.level = topic_levels.level;

ALTER TABLE topic_levels ALTER COLUMN position SET NOT NULL;
ALTER TABLE topic_levels ADD UNIQUE (level, position);
ALTER TABLE topics DROP COLUMN position;
