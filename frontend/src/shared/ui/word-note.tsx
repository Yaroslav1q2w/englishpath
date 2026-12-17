import { cn } from 'cn'

interface WordNoteProps {
  note: string
  className?: string
}

export function WordNote({ note, className }: WordNoteProps) {
  return (
    <p className={cn('border-l-2 border-sage py-0.5 pl-3 text-sm', className)}>
      <span className="font-semibold">Зверни увагу:</span> {note}
    </p>
  )
}
