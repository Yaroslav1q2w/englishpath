import type { ComponentProps } from 'react'
import { cn } from 'cn'
import { Progress as ProgressPrimitive } from 'radix-ui'

type ProgressProps = Omit<
  ComponentProps<typeof ProgressPrimitive.Root>,
  'value'
> & {
  value: number
}

export function Progress({ className, value, ...props }: ProgressProps) {
  return (
    <ProgressPrimitive.Root
      value={value}
      className={cn(
        'h-2 w-full overflow-hidden rounded-full bg-border',
        className,
      )}
      {...props}
    >
      <ProgressPrimitive.Indicator
        className="h-full rounded-full bg-sage transition-[width] duration-200"
        style={{ width: `${value}%` }}
      />
    </ProgressPrimitive.Root>
  )
}
