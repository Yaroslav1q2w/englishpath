ALTER TABLE words DROP CONSTRAINT words_part_of_speech_check;

ALTER TABLE words ADD CONSTRAINT words_part_of_speech_check CHECK (
  part_of_speech IN (
    'noun', 'verb', 'adj', 'adv', 'pron', 'prep', 'conj', 'det', 'num', 'interj', 'phrase'
  )
);
