// 80 -> "1 год 20 хв", 45 -> "45 хв"
export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  if (hours === 0) return `${rest} хв`
  return rest === 0 ? `${hours} год` : `${hours} год ${rest} хв`
}
