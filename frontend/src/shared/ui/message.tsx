import type { ReactNode } from 'react'

interface MessageProps {
  title: string
  text?: string
  action: ReactNode
}

export function Message({ title, text, action }: MessageProps) {
  return (
    <div className="grid justify-items-start gap-6">
      <div className="grid gap-2">
        <h1 className="heading text-2xl">{title}</h1>
        {text && <p className="text-muted-foreground">{text}</p>}
      </div>
      {action}
    </div>
  )
}
