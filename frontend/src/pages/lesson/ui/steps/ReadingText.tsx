import { useMemo } from 'react'
import { type Word, parseReadingText } from '@englishpath/domain'
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/popover'

interface ReadingTextProps {
  text: string
  words: Map<string, Word>
}

export function ReadingText({ text, words }: ReadingTextProps) {
  const paragraphs = useMemo(() => parseReadingText(text), [text])

  return (
    <div className="grid gap-4 text-lg leading-[1.875rem]" lang="en">
      {paragraphs.map((segments, paragraphIndex) => (
        <p key={paragraphIndex}>
          {segments.map((segment, index) => {
            const word = segment.wordId && words.get(segment.wordId)
            return word ? (
              <WordWithTranslation
                key={index}
                text={segment.text}
                word={word}
              />
            ) : (
              <span key={index}>{segment.text}</span>
            )
          })}
        </p>
      ))}
    </div>
  )
}

function WordWithTranslation({ text, word }: { text: string; word: Word }) {
  return (
    <Popover>
      <PopoverTrigger className="cursor-pointer rounded-sm underline decoration-sage decoration-dotted decoration-2 underline-offset-4 hover:bg-secondary data-[state=open]:bg-secondary">
        {text}
      </PopoverTrigger>
      <PopoverContent>
        <p className="font-semibold text-sage-strong">{word.translation}</p>
        <p className="text-sm text-muted-foreground" lang="en">
          {word.word} {word.ipa}
        </p>
      </PopoverContent>
    </Popover>
  )
}
