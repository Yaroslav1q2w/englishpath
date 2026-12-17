import type { Grammar } from '@englishpath/domain'
import { Check, X } from 'lucide-react'
import { Emphasis } from './Emphasis'

export function MistakeList({
  mistakes,
}: {
  mistakes: Grammar['commonMistakes']
}) {
  return (
    <ul className="divide-y border-y">
      {mistakes.map((mistake) => (
        <li key={mistake.wrong} className="grid content-start gap-1 py-4">
          <p className="flex gap-2 text-destructive">
            <X className="mt-0.5 size-5 shrink-0" aria-label="Неправильно:" />
            <s lang="en">{mistake.wrong}</s>
          </p>
          <p className="flex gap-2 text-success">
            <Check className="mt-0.5 size-5 shrink-0" aria-label="Правильно:" />
            <span
              lang="en"
              className="[&_mark]:bg-transparent [&_mark]:px-0 [&_mark]:text-success"
            >
              <Emphasis text={mistake.right} />
            </span>
          </p>
          <p className="pl-7 text-sm">{mistake.note}</p>
        </li>
      ))}
    </ul>
  )
}
