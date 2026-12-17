import type { ReactNode } from 'react'
import { cn } from 'cn'
import { Volume2 } from 'lucide-react'
import { canSpeak, speak, speakAll } from '../lib/speech'
import { Button } from './button'

interface SpeakButtonProps {
  text: string
  label?: string
  className?: string
}

export function SpeakButton({ text, label, className }: SpeakButtonProps) {
  if (!canSpeak()) return null

  return (
    <button
      type="button"
      aria-label={label ?? `Прослухати ${text}`}
      onClick={() => speak(text)}
      className={cn(
        'grid size-11 shrink-0 place-items-center rounded-full border text-sage-strong transition-colors duration-150 hover:border-primary hover:bg-primary hover:text-primary-foreground',
        className,
      )}
    >
      <Volume2 className="size-5" aria-hidden />
    </button>
  )
}

interface ListenButtonProps {
  texts: readonly string[]
  children: ReactNode
}

export function ListenButton({ texts, children }: ListenButtonProps) {
  if (!canSpeak()) return null

  return (
    <Button type="button" variant="outline" onClick={() => speakAll(texts)}>
      <Volume2 aria-hidden />
      {children}
    </Button>
  )
}
