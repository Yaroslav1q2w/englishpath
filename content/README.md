# content

## Уроки

JSON-файли: `content/<рівень>/unit-XX/lesson-XX.json`, наприклад `content/a2/unit-01/lesson-01.json`.

Формат уроку — [docs/lesson-format.md](../docs/lesson-format.md). Перевірити всі уроки: `cd backend && npm run content:validate`.

## Слова

`content/words/cefr-j-1.5.csv` — слова з рівнями A1–B2, копія з [openlanguageprofiles/olp-en-cefrj](https://github.com/openlanguageprofiles/olp-en-cefrj). Файл не редагуємо. Завантажити в базу: `npm run words:import -w backend`.

Джерело, яке треба вказувати:

> The CEFR-J Wordlist Version 1.5. Compiled by Yukio Tono, Tokyo University of Foreign Studies. Retrieved from http://www.cefr-j.org/download.html on 1/20/2020.
