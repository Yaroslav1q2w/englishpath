import type { ComponentProps } from 'react'
import { cn } from 'cn'

export function Skeleton({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={cn('animate-pulse rounded-lg bg-border', className)}
      {...props}
    />
  )
}
