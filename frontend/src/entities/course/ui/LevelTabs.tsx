import type { Level } from '@englishpath/domain'
import { SegmentedLinks } from '@/shared/ui/segmented-links'
import { COURSE_LEVELS } from '../config/course-levels'

interface LevelTabsProps {
  label: string
  current: Level | undefined
  to: (level: Level) => string
}

export function LevelTabs({ label, current, to }: LevelTabsProps) {
  return (
    <SegmentedLinks
      label={label}
      className="max-w-md"
      segments={COURSE_LEVELS.map(({ level, name }) => ({
        to: to(level),
        label: `${level}, ${name}`,
        isCurrent: level === current,
        content: level,
      }))}
    />
  )
}
