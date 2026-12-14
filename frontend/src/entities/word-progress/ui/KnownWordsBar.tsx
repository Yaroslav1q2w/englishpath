import { plural } from '@/shared/lib/plural'
import { Progress } from '@/shared/ui/progress'

interface KnownWordsBarProps {
  known: number
  total: number
}

export function KnownWordsBar({ known, total }: KnownWordsBarProps) {
  return (
    <div className="grid gap-2">
      <Progress
        value={(known / total) * 100}
        aria-hidden
        className="bg-sage/25"
      />
      <p className="font-semibold text-sage-strong tabular-nums">
        {known} з {plural(total, 'слова', 'слів', 'слів')}
      </p>
    </div>
  )
}
