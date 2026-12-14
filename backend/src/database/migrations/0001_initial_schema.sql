CREATE TABLE levels (
  code    text PRIMARY KEY CHECK (code IN ('A1', 'A2', 'B1', 'B2')),
  name    text NOT NULL,
  outcome text NOT NULL
);

CREATE TABLE units (
  id            integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  level         text NOT NULL REFERENCES levels (code),
  number        smallint NOT NULL CHECK (number > 0),
  title         text NOT NULL,
  grammar_topic text,
  UNIQUE (level, number)
);

CREATE TABLE lessons (
  id            integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  unit_id       integer NOT NULL REFERENCES units (id),
  number        smallint NOT NULL CHECK (number > 0),
  title         text NOT NULL,
  grammar_topic text NOT NULL,
  content       jsonb CHECK (jsonb_typeof(content) = 'object'),
  UNIQUE (unit_id, number)
);

CREATE TABLE topics (
  id   text PRIMARY KEY CHECK (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text NOT NULL UNIQUE
);

CREATE TABLE words (
  id             text PRIMARY KEY CHECK (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  word           text NOT NULL,
  part_of_speech text NOT NULL CHECK (
    part_of_speech IN ('noun', 'verb', 'adj', 'adv', 'pron', 'prep', 'conj', 'det', 'phrase')
  ),
  level          text REFERENCES levels (code),
  translation    text,
  ipa            text,
  example_en     text,
  example_uk     text,
  is_published   boolean NOT NULL DEFAULT false,
  CONSTRAINT words_published_complete CHECK (
    NOT is_published
    OR num_nulls(level, translation, ipa, example_en, example_uk) = 0
  ),
  CONSTRAINT words_meaning_key UNIQUE NULLS NOT DISTINCT (word, part_of_speech, translation)
);

CREATE INDEX words_level_word_idx ON words (level, word);

CREATE TABLE word_topics (
  word_id  text NOT NULL REFERENCES words (id) ON DELETE CASCADE,
  topic_id text NOT NULL REFERENCES topics (id),
  PRIMARY KEY (word_id, topic_id)
);

CREATE INDEX word_topics_topic_id_idx ON word_topics (topic_id);

CREATE TABLE lesson_words (
  lesson_id integer NOT NULL REFERENCES lessons (id) ON DELETE CASCADE,
  word_id   text NOT NULL REFERENCES words (id),
  role      text NOT NULL CHECK (role IN ('new', 'review')),
  position  smallint NOT NULL CHECK (position > 0),
  PRIMARY KEY (lesson_id, word_id),
  UNIQUE (lesson_id, role, position)
);

CREATE INDEX lesson_words_word_id_idx ON lesson_words (word_id);
CREATE UNIQUE INDEX lesson_words_introduced_once ON lesson_words (word_id) WHERE role = 'new';

CREATE TABLE users (
  id            uuid PRIMARY KEY DEFAULT uuidv7(),
  email         text NOT NULL,
  password_hash text NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX users_email_key ON users (lower(email));

CREATE TABLE lesson_progress (
  user_id      uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  lesson_id    integer NOT NULL REFERENCES lessons (id),
  best_percent smallint NOT NULL CHECK (best_percent BETWEEN 0 AND 100),
  updated_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, lesson_id)
);

CREATE INDEX lesson_progress_lesson_id_idx ON lesson_progress (lesson_id);

CREATE TABLE word_progress (
  user_id         uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  word_id         text NOT NULL REFERENCES words (id),
  correct_days    smallint NOT NULL DEFAULT 0 CHECK (correct_days >= 0),
  last_correct_on date,
  PRIMARY KEY (user_id, word_id),
  CONSTRAINT word_progress_last_correct_day CHECK (
    (correct_days = 0) = (last_correct_on IS NULL)
  )
);

CREATE INDEX word_progress_word_id_idx ON word_progress (word_id);
