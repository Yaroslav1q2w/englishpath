import type { ReactNode } from 'react'

interface MessageScreenProps {
  title: string
  text?: string
  action: ReactNode
}

export function MessageScreen({ title, text, action }: MessageScreenProps) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-160 flex-col items-start justify-center gap-6 px-4 sm:px-6">
      <div className="grid gap-2">
        <h1 className="text-2xl">{title}</h1>
        {text && <p className="text-muted-foreground">{text}</p>}
      </div>
      {action}
    </main>
  )
}
