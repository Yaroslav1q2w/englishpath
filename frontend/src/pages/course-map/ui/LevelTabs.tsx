import { NavLink } from 'react-router'
import { COURSE_LEVELS } from '@/entities/course'
import { paths } from '@/shared/config'

export function LevelTabs() {
  return (
    <nav aria-label="Рівні курсу">
      <ul className="grid max-w-md grid-cols-4 gap-1 rounded-xl bg-muted p-1">
        {COURSE_LEVELS.map(({ level, name }) => (
          <li key={level}>
            <NavLink
              to={paths.course(level)}
              aria-label={`${level}, ${name}`}
              className="heading grid min-h-11 place-items-center rounded-lg text-lg text-muted-foreground transition-colors duration-150 hover:text-foreground aria-[current=page]:bg-card aria-[current=page]:text-foreground"
            >
              {level}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
