import { cn } from 'cn'
import { Link, NavLink } from 'react-router'
import { paths } from '@/shared/config'
import { Container } from '@/shared/ui/container'
import { Logo } from './Logo'

const linkClass =
  'inline-flex min-h-11 items-center rounded-md px-3 font-medium decoration-sage decoration-2 underline-offset-8 transition-colors duration-150 hover:underline aria-[current=page]:underline sm:px-4'

export function Header() {
  return (
    <header className="sticky top-0 z-10 border-b bg-background">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Logo />
        <nav aria-label="Головне меню" className="-mr-3 flex gap-1 sm:mr-0">
          <NavLink to={paths.course()} className={linkClass}>
            Курс
          </NavLink>
          <NavLink to={paths.words()} className={linkClass}>
            Словник
          </NavLink>
          <Link
            to={paths.homeSection('lesson')}
            className={cn(linkClass, 'max-sm:hidden')}
          >
            Як це працює
          </Link>
        </nav>
      </Container>
    </header>
  )
}
