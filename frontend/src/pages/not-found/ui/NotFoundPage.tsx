import { Link } from 'react-router'
import { paths } from '@/shared/config'
import { Button } from '@/shared/ui/button'
import { MessageScreen } from '@/shared/ui/message-screen'

export function NotFoundPage() {
  return (
    <MessageScreen
      title="Такої сторінки немає"
      action={
        <Button asChild>
          <Link to={paths.home}>До списку уроків</Link>
        </Button>
      }
    />
  )
}
