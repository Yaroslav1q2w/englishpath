import { Link } from 'react-router'
import { paths } from '@/shared/config'

export function Logo() {
  return (
    <Link
      to={paths.home}
      className="-ml-1 inline-flex min-h-11 items-center rounded-md px-1 font-serif text-xl font-semibold tracking-tight"
    >
      English
      <span className="font-normal italic">Path</span>
    </Link>
  )
}
