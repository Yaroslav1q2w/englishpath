import { cn } from 'cn'
import { Volume2 } from 'lucide-react'
import { canSpeak, speak } from '../lib/speech'

interface SpeakButtonProps {
  text: string
  className?: string
}

export function SpeakButton({ text, className }: SpeakButtonProps) {
  if (!canSpeak()) return null

  return (
    <button
      type="button"
      aria-label={`Прослухати ${text}`}
      onClick={() => speak(text)}
      className={cn(
        'grid size-11 shrink-0 place-items-center rounded-full bg-secondary text-sage-strong transition-colors duration-150 hover:bg-primary hover:text-primary-foreground',
        className,
      )}
    >
      <Volume2 className="size-5" aria-hidden />
    </button>
  )
}
