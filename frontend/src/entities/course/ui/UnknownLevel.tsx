import { Link } from 'react-router'
import { Button } from '@/shared/ui/button'
import { Container } from '@/shared/ui/container'
import { Message } from '@/shared/ui/message'

interface UnknownLevelProps {
  backTo: string
  backLabel: string
}

export function UnknownLevel({ backTo, backLabel }: UnknownLevelProps) {
  return (
    <Container className="py-24 sm:py-32">
      <Message
        title="Такого рівня немає"
        text="Є чотири рівні: A1, A2, B1 і B2."
        action={
          <Button asChild>
            <Link to={backTo}>{backLabel}</Link>
          </Button>
        }
      />
    </Container>
  )
}
