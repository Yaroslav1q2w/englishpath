import { useState } from 'react'
import { type Answer, GAP, type PublicExerciseSet } from '@englishpath/domain'
import { cn } from 'cn'
import { shuffle } from '@/shared/lib/shuffle'
import { Input } from '@/shared/ui/input'
import { answerText } from '../../model/answer-text'
import type { Drafts } from '../../model/draft-answer'
import type { SavedResult, SetResults } from '../../model/lesson-session.store'
import { ChoiceGroup } from './ChoiceGroup'
import { GapText } from './GapText'
import { ItemShell } from './ItemShell'
import { MatchBoard } from './MatchBoard'
import { optionStyles } from './option-state'
import { SequenceBuilder } from './SequenceBuilder'

interface ExerciseItemsProps {
  set: PublicExerciseSet
  drafts: Drafts
  // A checked item shows its result and can't be changed.
  results: SetResults | undefined
  disabled: boolean
  onChange: (changes: Drafts) => void
}

export function ExerciseItems({
  set,
  drafts,
  results,
  disabled,
  onChange,
}: ExerciseItemsProps) {
  if (set.type === 'match') {
    return (
      <MatchBoard
        set={set}
        drafts={drafts}
        results={results}
        disabled={disabled}
        onChange={onChange}
      />
    )
  }

  return (
    <div className="grid gap-4">
      {set.type === 'fill_gap' && set.bank.length > 0 && (
        <WordBank words={set.bank} drafts={drafts} results={results} />
      )}
      <ol className="divide-y border-y">
        {set.items.map((item, index) => {
          const result = results?.[item.id]
          return (
            <ItemShell
              key={item.id}
              number={index + 1}
              result={result}
              correctText={
                result && answerText(set, item.id, result.correctAnswer)
              }
              hasSample={set.type === 'personal'}
            >
              <ItemBody
                set={set}
                index={index}
                answer={result?.answer ?? drafts[item.id]}
                result={result}
                disabled={disabled || result !== undefined}
                onChange={(answer) => onChange({ [item.id]: answer })}
              />
            </ItemShell>
          )
        })}
      </ol>
    </div>
  )
}

interface ItemBodyProps {
  set: Exclude<PublicExerciseSet, { type: 'match' }>
  index: number
  answer: Answer | undefined
  result: SavedResult | undefined
  disabled: boolean
  onChange: (answer: Answer) => void
}

function ItemBody({
  set,
  index,
  answer,
  result,
  disabled,
  onChange,
}: ItemBodyProps) {
  const correct = result?.correctAnswer

  switch (set.type) {
    case 'choose': {
      const item = set.items[index]
      return (
        <>
          <p className="text-lg" lang={set.promptLang}>
            <GapText text={item.prompt} />
          </p>
          <ShuffledChoice
            label={item.prompt}
            options={item.options}
            lang={set.optionsLang}
            selectedId={answer?.type === 'choose' ? answer.optionId : undefined}
            correctId={
              correct?.type === 'choose' ? correct.optionId : undefined
            }
            disabled={disabled}
            onSelect={(optionId) => onChange({ type: 'choose', optionId })}
          />
        </>
      )
    }
    case 'true_false': {
      const item = set.items[index]
      const idOf = (value: boolean | undefined) =>
        value === undefined ? undefined : String(value)
      return (
        <>
          <p className="text-lg" lang="en">
            {item.statement}
          </p>
          <ChoiceGroup
            label={item.statement}
            options={TRUE_FALSE}
            selectedId={idOf(
              answer?.type === 'true_false' ? answer.value : undefined,
            )}
            correctId={idOf(
              correct?.type === 'true_false' ? correct.value : undefined,
            )}
            disabled={disabled}
            onSelect={(id) =>
              onChange({ type: 'true_false', value: id === 'true' })
            }
          />
        </>
      )
    }
    case 'categorize': {
      const item = set.items[index]
      return (
        <>
          <p className="text-lg font-semibold" lang="en">
            {item.text}
          </p>
          <ChoiceGroup
            label={item.text}
            options={set.groups.map(({ id, title }) => ({ id, text: title }))}
            selectedId={
              answer?.type === 'categorize' ? answer.groupId : undefined
            }
            correctId={
              correct?.type === 'categorize' ? correct.groupId : undefined
            }
            disabled={disabled}
            onSelect={(groupId) => onChange({ type: 'categorize', groupId })}
          />
        </>
      )
    }
    case 'fill_gap': {
      const item = set.items[index]
      const [before, after] = item.sentence.split(GAP)
      return (
        <>
          <p className="text-lg leading-[3.25rem]" lang="en">
            {before}
            <TextField
              className="mx-1 inline-block w-40 align-middle text-lg sm:w-48"
              label="Пропущене слово"
              value={answer?.type === 'fill_gap' ? answer.text : ''}
              correct={result?.correct}
              disabled={disabled}
              onChange={(text) => onChange({ type: 'fill_gap', text })}
            />
            {after}
          </p>
          {item.hint && (
            <p className="text-sm text-sage-strong">
              Підказка: <span className="font-semibold">{item.hint}</span>
            </p>
          )}
        </>
      )
    }
    case 'write_sentence': {
      const item = set.items[index]
      return (
        <>
          {(!set.prefill || item.cue) && (
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              {!set.prefill && (
                <p className="text-lg" lang={set.promptLang}>
                  {item.prompt}
                </p>
              )}
              {item.cue && (
                <span className="rounded-sm bg-secondary px-2 py-0.5 text-sm font-semibold text-sage-strong">
                  {item.cue}
                </span>
              )}
            </div>
          )}
          <TextField
            label={set.prefill ? `Виправ: ${item.prompt}` : 'Твоя відповідь'}
            value={answer?.type === 'write_sentence' ? answer.text : ''}
            correct={result?.correct}
            disabled={disabled}
            onChange={(text) => onChange({ type: 'write_sentence', text })}
          />
        </>
      )
    }
    case 'build_sentence': {
      const item = set.items[index]
      return (
        <>
          <p className="text-lg">{item.uk}</p>
          <SequenceBuilder
            bank={item.words}
            chosen={answer?.type === 'build_sentence' ? answer.words : []}
            layout="words"
            label="Твоє речення"
            placeholder="Натискай на слова по порядку"
            correct={result?.correct}
            disabled={disabled}
            onChange={(words) => onChange({ type: 'build_sentence', words })}
          />
        </>
      )
    }
    case 'personal': {
      const item = set.items[index]
      return (
        <>
          <p className="text-lg">{item.prompt}</p>
          {item.starter && (
            <p className="text-sage-strong">
              Почни так:{' '}
              <span lang="en" className="font-serif text-lg text-foreground">
                {item.starter}
              </span>
            </p>
          )}
          <TextField
            label={item.prompt}
            value={answer?.type === 'personal' ? answer.text : ''}
            correct={undefined}
            disabled={disabled}
            onChange={(text) => onChange({ type: 'personal', text })}
          />
        </>
      )
    }
    case 'order': {
      const item = set.items[index]
      return (
        <SequenceBuilder
          bank={item.lines}
          chosen={answer?.type === 'order' ? answer.lines : []}
          layout="lines"
          label="Твій порядок"
          placeholder="Натискай на репліки по порядку"
          correct={result?.correct}
          disabled={disabled}
          onChange={(lines) => onChange({ type: 'order', lines })}
        />
      )
    }
  }
}

const TRUE_FALSE = [
  { id: 'true', text: 'Правда' },
  { id: 'false', text: 'Неправда' },
]

function ShuffledChoice(props: Parameters<typeof ChoiceGroup>[0]) {
  // Shuffled once: the order must not change while the item is on the screen.
  const [options] = useState(() => shuffle(props.options))
  return <ChoiceGroup {...props} options={options} />
}

interface TextFieldProps {
  label: string
  value: string
  correct: boolean | undefined
  disabled: boolean
  className?: string
  onChange: (text: string) => void
}

function TextField({
  label,
  value,
  correct,
  disabled,
  className,
  onChange,
}: TextFieldProps) {
  return (
    <Input
      className={cn(
        className,
        correct !== undefined && optionStyles[correct ? 'correct' : 'wrong'],
      )}
      lang="en"
      aria-label={label}
      autoCapitalize="none"
      autoComplete="off"
      autoCorrect="off"
      spellCheck={false}
      maxLength={300}
      readOnly={disabled}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  )
}

function WordBank({
  words,
  drafts,
  results,
}: {
  words: readonly string[]
  drafts: Drafts
  results: SetResults | undefined
}) {
  const checked = Object.entries(results ?? {}).map(
    ([itemId, { answer }]) => [itemId, answer] as const,
  )
  const given = { ...drafts, ...Object.fromEntries(checked) }
  const used = new Set(
    Object.values(given).flatMap((answer) =>
      answer.type === 'fill_gap' ? [answer.text.trim().toLowerCase()] : [],
    ),
  )
  return (
    <div className="grid gap-2 border-l-2 border-sage py-1 pl-4">
      <p className="text-sm font-semibold text-sage-strong">Банк слів</p>
      <ul className="flex flex-wrap gap-2" lang="en">
        {words.map((word) => {
          const isUsed = used.has(word.toLowerCase())
          return (
            <li
              key={word}
              className={cn(
                'rounded-md bg-card px-3 py-1',
                isUsed && 'text-muted-foreground line-through',
              )}
            >
              {word}
              {isUsed && <span className="sr-only"> (використано)</span>}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
