import { useMemo } from 'react'
import {
  type TextSegment,
  type Word,
  parseReadingText,
} from '@englishpath/domain'
import { cn } from 'cn'
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/popover'

interface MarkedTextProps {
  text: string
  words: Map<string, Word>
  className?: string
}

export function MarkedParagraphs({ text, words, className }: MarkedTextProps) {
  const paragraphs = useMemo(() => parseReadingText(text), [text])

  return (
    <div className={cn('grid gap-5', className)} lang="en">
      {paragraphs.map((segments, index) => (
        <p key={index}>
          <Segments segments={segments} words={words} />
        </p>
      ))}
    </div>
  )
}

export function MarkedLine({ text, words, className }: MarkedTextProps) {
  const segments = useMemo(() => parseReadingText(text).flat(), [text])

  return (
    <span className={className} lang="en">
      <Segments segments={segments} words={words} />
    </span>
  )
}

function Segments({
  segments,
  words,
}: {
  segments: TextSegment[]
  words: Map<string, Word>
}) {
  return segments.map((segment, index) => {
    const word = segment.wordId && words.get(segment.wordId)
    return word ? (
      <WordWithTranslation key={index} text={segment.text} word={word} />
    ) : (
      <span key={index}>{segment.text}</span>
    )
  })
}

function WordWithTranslation({ text, word }: { text: string; word: Word }) {
  return (
    <Popover>
      <PopoverTrigger className="cursor-pointer rounded-sm underline decoration-sage decoration-dotted decoration-2 underline-offset-4 hover:bg-secondary data-[state=open]:bg-secondary">
        {text}
      </PopoverTrigger>
      <PopoverContent>
        <p className="font-semibold text-sage-strong" lang="uk">
          {word.translation}
        </p>
        <p className="text-sm text-muted-foreground" lang="en">
          {word.word} {word.ipa}
        </p>
      </PopoverContent>
    </Popover>
  )
}
