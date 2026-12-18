import { useEffect } from 'react'

// A block counts as visible once its top passes this share of the screen.
const READING_LINE = 0.35

export function blockAtLine(
  blocks: readonly { id: string; top: number }[],
  line: number,
): string | undefined {
  let current = blocks[0]?.id
  for (const { id, top } of blocks) {
    if (top <= line) current = id
  }
  return current
}

export function useVisibleBlock(
  ids: readonly string[],
  onChange: (id: string) => void,
): void {
  useEffect(() => {
    let frame = 0

    function update() {
      frame = 0
      const blocks = ids.flatMap((id) => {
        const element = document.getElementById(id)
        return element ? [{ id, top: element.getBoundingClientRect().top }] : []
      })
      const id = blockAtLine(blocks, window.innerHeight * READING_LINE)
      if (id) onChange(id)
    }

    function handleScroll() {
      frame ||= requestAnimationFrame(update)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', handleScroll)
      cancelAnimationFrame(frame)
    }
  }, [ids, onChange])
}
