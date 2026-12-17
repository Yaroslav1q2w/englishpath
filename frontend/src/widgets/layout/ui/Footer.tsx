import { Link } from 'react-router'
import { COURSE_LEVELS } from '@/entities/course'
import { paths } from '@/shared/config'
import { Container } from '@/shared/ui/container'
import { Logo } from './Logo'

const LEARNING_LINKS = [
  { title: 'Наступний урок', to: paths.home },
  { title: 'Словник', to: paths.words() },
  { title: 'Як побудований урок', to: paths.homeSection('lesson') },
  { title: 'Скільки це триває', to: paths.homeSection('pace') },
]

const LEVEL_LINKS = COURSE_LEVELS.map(({ level, name }) => ({
  title: `${level} · ${name}`,
  to: paths.course(level),
}))

export function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground">
      <Container className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr] lg:py-16">
        <div className="grid content-start justify-items-start gap-3 sm:max-lg:col-span-2">
          <Logo />
          <p className="max-w-80 text-primary-foreground/70">
            Курс англійської з поясненнями українською. Рівні від A1 до B2,
            словник за темами.
          </p>
        </div>
        <FooterLinks title="Курс" links={LEVEL_LINKS} />
        <FooterLinks title="Навчання" links={LEARNING_LINKS} />
      </Container>
    </footer>
  )
}

interface FooterLinksProps {
  title: string
  links: { title: string; to: string }[]
}

function FooterLinks({ title, links }: FooterLinksProps) {
  return (
    <nav aria-label={title}>
      <h2 className="heading text-lg">{title}</h2>
      <ul className="mt-2">
        {links.map((link) => (
          <li key={link.to}>
            <Link
              to={link.to}
              className="inline-flex min-h-11 items-center text-primary-foreground/70 transition-colors duration-150 hover:text-primary-foreground"
            >
              {link.title}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
