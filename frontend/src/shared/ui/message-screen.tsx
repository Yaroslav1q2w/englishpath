import type { ComponentProps } from 'react'
import { Message } from './message'

type MessageScreenProps = ComponentProps<typeof Message>

export function MessageScreen(props: MessageScreenProps) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-160 flex-col justify-center px-4 sm:px-6">
      <Message {...props} />
    </main>
  )
}
