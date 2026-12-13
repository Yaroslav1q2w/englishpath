import type { ComponentProps } from 'react'
import { cn } from 'cn'

export function Input({ className, ...props }: ComponentProps<'input'>) {
  return (
    <input
      className={cn(
        'h-12 w-full rounded-lg border border-input bg-card px-3 text-base placeholder:text-muted-foreground',
        className,
      )}
      {...props}
    />
  )
}
