import type { TopicWord } from '@englishpath/domain'
import { SpeakButton } from '@/shared/ui/speak-button'
import { WordNote } from '@/shared/ui/word-note'
import { groupByLetter } from '../model/letters'

export function WordList({ words }: { words: TopicWord[] }) {
  return (
    <div className="grid gap-10 lg:gap-14">
      {groupByLetter(words).map(({ letter, words: items }) => (
        <section
          key={letter}
          aria-labelledby={`letter-${letter}`}
          className="grid gap-2 lg:grid-cols-[8rem_1fr] lg:gap-8"
        >
          <h2
            id={`letter-${letter}`}
            lang="en"
            className="heading self-start text-4xl text-sage-strong lg:sticky lg:top-20 lg:text-6xl"
          >
            {letter}
          </h2>
          <ul className="border-b">
            {items.map((word) => (
              <WordRow key={word.id} word={word} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

function WordRow({ word }: { word: TopicWord }) {
  return (
    <li className="flex gap-4 border-t py-5">
      <SpeakButton text={word.word} />
      <div className="grid flex-1 gap-x-8 gap-y-1 md:grid-cols-[1fr_1fr_1.5fr]">
        <div
          lang="en"
          className="flex flex-wrap items-baseline gap-x-3 md:block"
        >
          <p className="font-serif text-xl font-semibold">{word.word}</p>
          <p className="text-muted-foreground">{word.ipa}</p>
        </div>
        <p className="text-lg font-semibold">{word.translation}</p>
        <div className="mt-2 md:mt-0">
          <p lang="en" className="font-serif italic">
            {word.example.en}
          </p>
          <p className="text-muted-foreground">{word.example.uk}</p>
          {word.note && <WordNote note={word.note} className="mt-2" />}
        </div>
      </div>
    </li>
  )
}
