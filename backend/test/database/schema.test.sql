-- Needs a freshly migrated database. Rolls everything back.
BEGIN;

CREATE FUNCTION pg_temp.expect_rejected(statement text, expected_constraint text)
RETURNS void LANGUAGE plpgsql AS $$
DECLARE
  violated text;
BEGIN
  BEGIN
    EXECUTE statement;
  EXCEPTION WHEN integrity_constraint_violation THEN
    GET STACKED DIAGNOSTICS violated = CONSTRAINT_NAME;
    IF violated <> expected_constraint THEN
      RAISE EXCEPTION 'expected % to fail, got %: %', expected_constraint, violated, statement;
    END IF;
    RETURN;
  END;
  RAISE EXCEPTION 'expected % to reject: %', expected_constraint, statement;
END $$;

CREATE FUNCTION pg_temp.expect_equal(what text, actual text, expected text)
RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  IF actual IS DISTINCT FROM expected THEN
    RAISE EXCEPTION '%: expected %, got %', what, expected, actual;
  END IF;
END $$;

SELECT pg_temp.expect_equal('levels', (SELECT string_agg(code, ',' ORDER BY code) FROM levels), 'A1,A2,B1,B2');

INSERT INTO units (level, number, title, grammar_topic) VALUES
  ('A1', 1, 'Привітання', 'am / is / are'),
  ('A2', 1, 'Про себе', NULL);

INSERT INTO lessons (unit_id, number, title, grammar_topic, content)
SELECT units.id, lesson.number, lesson.title, 'Present Simple', lesson.content
FROM units, (VALUES
  (1, 'Мій тиждень', '{"intro": "…"}'::jsonb),
  (2, 'Зовнішність', '{"intro": "…"}'::jsonb),
  (3, 'Ще без контенту', NULL)
) AS lesson (number, title, content)
WHERE units.level = 'A2';

INSERT INTO topics (id) VALUES ('food'), ('shopping');

INSERT INTO topic_levels (topic_id, level, name, position) VALUES
  ('food', 'A1', 'Їжа і напої', 1), ('food', 'A2', 'Готуємо і замовляємо', 1);

INSERT INTO words (id, word, part_of_speech, level, translation, ipa, example_en, example_uk, is_published) VALUES
  ('cook-verb', 'cook', 'verb', 'A1', 'готувати', '/kʊk/', 'I cook.', 'Я готую.', true),
  ('flour-noun', 'flour', 'noun', 'A2', 'борошно', '/ˈflaʊə/', 'Add flour.', 'Додай борошно.', true),
  ('garlic-noun', 'garlic', 'noun', 'A2', 'часник', '/ˈɡɑːlɪk/', 'I like garlic.', 'Я люблю часник.', true),
  ('onion-noun', 'onion', 'noun', 'A2', NULL, NULL, NULL, NULL, false);

INSERT INTO word_topics (word_id, topic_id) VALUES
  ('cook-verb', 'food'), ('flour-noun', 'food'), ('garlic-noun', 'food'),
  ('onion-noun', 'food'), ('flour-noun', 'shopping');

INSERT INTO lesson_words (lesson_id, word_id, role, position)
SELECT lessons.id, entry.word_id, entry.role, entry.position
FROM lessons JOIN (VALUES
  (1, 'garlic-noun', 'new', 1),
  (1, 'cook-verb', 'new', 2),
  (2, 'flour-noun', 'new', 1),
  (2, 'cook-verb', 'review', 1)
) AS entry (lesson_number, word_id, role, position) ON entry.lesson_number = lessons.number;

INSERT INTO users (email, password_hash) VALUES ('ann@example.com', 'hash'), ('bob@example.com', 'hash');

INSERT INTO lesson_progress (user_id, lesson_id, best_percent)
SELECT users.id, lessons.id, 85 FROM users, lessons
WHERE users.email = 'ann@example.com' AND lessons.number = 1;

INSERT INTO word_progress (user_id, word_id, correct_days, last_correct_on)
SELECT users.id, entry.word_id, entry.correct_days, entry.last_correct_on
FROM users, (VALUES
  ('garlic-noun', 3, DATE '2026-12-14'), ('flour-noun', 1, DATE '2026-12-14')
) AS entry (word_id, correct_days, last_correct_on)
WHERE users.email = 'ann@example.com';

SELECT pg_temp.expect_equal('known words in "Food, A2"', (
  SELECT count(*) FILTER (WHERE word_progress.correct_days >= 3) || '/' || count(*)
  FROM word_topics
  JOIN words ON words.id = word_topics.word_id
  LEFT JOIN word_progress ON word_progress.word_id = words.id
    AND word_progress.user_id = (SELECT id FROM users WHERE email = 'ann@example.com')
  WHERE word_topics.topic_id = 'food' AND words.level = 'A2' AND words.is_published
), '1/2');

SELECT pg_temp.expect_equal('new lesson words in order', (
  SELECT string_agg(lesson_words.word_id, ',' ORDER BY lesson_words.position)
  FROM lesson_words JOIN lessons ON lessons.id = lesson_words.lesson_id
  WHERE lessons.number = 1 AND lesson_words.role = 'new'
), 'garlic-noun,cook-verb');

SELECT pg_temp.expect_equal('words used in several lessons', (
  SELECT string_agg(word_id, ',') FROM (
    SELECT word_id FROM lesson_words GROUP BY word_id HAVING count(*) > 1
  ) AS repeated
), 'cook-verb');

SELECT pg_temp.expect_equal('next lesson after a passed one', (
  SELECT lessons.title
  FROM lessons
  JOIN units ON units.id = lessons.unit_id
  LEFT JOIN lesson_progress ON lesson_progress.lesson_id = lessons.id
    AND lesson_progress.user_id = (SELECT id FROM users WHERE email = 'ann@example.com')
  WHERE units.level = 'A2' AND lessons.content IS NOT NULL
    AND coalesce(lesson_progress.best_percent, 0) < 80
  ORDER BY units.number, lessons.number
  LIMIT 1
), 'Зовнішність');

SELECT pg_temp.expect_rejected(
  $$UPDATE words SET is_published = true WHERE id = 'onion-noun'$$,
  'words_published_complete');
SELECT pg_temp.expect_rejected(
  $$INSERT INTO words (id, word, part_of_speech) VALUES ('onion-noun-2', 'onion', 'noun')$$,
  'words_meaning_key');
SELECT pg_temp.expect_rejected(
  $$INSERT INTO words (id, word, part_of_speech) VALUES ('Red Onion', 'red onion', 'noun')$$,
  'words_id_check');
SELECT pg_temp.expect_rejected(
  $$INSERT INTO words (id, word, part_of_speech) VALUES ('salt-thing', 'salt', 'thing')$$,
  'words_part_of_speech_check');
SELECT pg_temp.expect_rejected(
  $$INSERT INTO words (id, word, part_of_speech, level) VALUES ('salt-noun', 'salt', 'noun', 'C1')$$,
  'words_level_fkey');

SELECT pg_temp.expect_rejected(
  $$INSERT INTO topic_levels (topic_id, level, name, position) VALUES ('food', 'A1', 'Продукти', 2)$$,
  'topic_levels_pkey');
SELECT pg_temp.expect_rejected(
  $$INSERT INTO topic_levels (topic_id, level, name, position) VALUES ('shopping', 'A1', 'Їжа і напої', 2)$$,
  'topic_levels_level_name_key');
SELECT pg_temp.expect_rejected(
  $$INSERT INTO topic_levels (topic_id, level, name, position) VALUES ('shopping', 'A1', 'Покупки', 1)$$,
  'topic_levels_level_position_key');
SELECT pg_temp.expect_rejected(
  $$INSERT INTO topic_levels (topic_id, level, name, position) VALUES ('shopping', 'A1', 'Покупки', 0)$$,
  'topic_levels_position_check');

INSERT INTO words (id, word, part_of_speech, translation) VALUES
  ('book-noun', 'book', 'noun', 'книга'),
  ('book-verb', 'book', 'verb', 'бронювати'),
  ('short-adj', 'short', 'adj', 'низький'),
  ('short-adj-2', 'short', 'adj', 'короткий'),
  ('seven-num', 'seven', 'num', 'сім'),
  ('hi-interj', 'hi', 'interj', 'привіт');

SELECT pg_temp.expect_rejected(
  $$INSERT INTO lessons (unit_id, number, title, grammar_topic)
    SELECT unit_id, number, 'Дубль', '…' FROM lessons WHERE number = 1$$,
  'lessons_unit_id_number_key');
SELECT pg_temp.expect_rejected(
  $$UPDATE lessons SET content = '[]' WHERE number = 1$$,
  'lessons_content_check');
SELECT pg_temp.expect_rejected(
  $$INSERT INTO lesson_words (lesson_id, word_id, role, position)
    SELECT id, 'garlic-noun', 'new', 2 FROM lessons WHERE number = 2$$,
  'lesson_words_introduced_once');
SELECT pg_temp.expect_rejected(
  $$DELETE FROM words WHERE id = 'cook-verb'$$,
  'lesson_words_word_id_fkey');

SELECT pg_temp.expect_rejected(
  $$INSERT INTO users (email, password_hash) VALUES ('Ann@Example.com', 'hash')$$,
  'users_email_key');
SELECT pg_temp.expect_rejected(
  $$UPDATE lesson_progress SET best_percent = 101$$,
  'lesson_progress_best_percent_check');
SELECT pg_temp.expect_rejected(
  $$INSERT INTO lesson_progress (user_id, lesson_id, best_percent)
    SELECT user_id, lesson_id, 90 FROM lesson_progress$$,
  'lesson_progress_pkey');
SELECT pg_temp.expect_rejected(
  $$UPDATE word_progress SET last_correct_on = NULL$$,
  'word_progress_last_correct_day');

UPDATE lessons SET number = 4 WHERE number = 1;
SELECT pg_temp.expect_equal('progress follows a moved lesson', (
  SELECT lessons.number::text FROM lesson_progress JOIN lessons ON lessons.id = lesson_progress.lesson_id
), '4');

DELETE FROM users WHERE email = 'ann@example.com';
SELECT pg_temp.expect_equal('progress left after deleting the user', (
  SELECT ((SELECT count(*) FROM lesson_progress) + (SELECT count(*) FROM word_progress))::text
), '0');

ROLLBACK;
