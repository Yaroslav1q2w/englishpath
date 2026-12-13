import { Button } from '@/shared/ui/button'
import { MessageScreen } from '@/shared/ui/message-screen'

export function RouteError() {
  return (
    <MessageScreen
      title="Щось пішло не так"
      text="Онови сторінку. Твої відповіді збережено."
      action={<Button onClick={() => window.location.reload()}>Оновити</Button>}
    />
  )
}
