import { Link } from 'react-router'
import { paths } from '@/shared/config'
import { Button } from '@/shared/ui/button'
import { Container } from '@/shared/ui/container'
import { Message } from '@/shared/ui/message'

export function NotFoundPage() {
  return (
    <Container className="py-24 sm:py-32">
      <title>Сторінку не знайдено · EnglishPath</title>
      <Message
        title="Такої сторінки немає"
        text="Можливо, адресу змінено. Усі уроки — на карті курсу."
        action={
          <Button asChild>
            <Link to={paths.course()}>До курсу</Link>
          </Button>
        }
      />
    </Container>
  )
}
