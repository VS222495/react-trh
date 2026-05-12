export function formatMetric(value: number | undefined | null, decimals = 2): string {
  if (value === undefined || value === null) return '—'
  if (isNaN(value)) return '—'
  if (!isFinite(value)) return '∞'
  return value.toFixed(decimals)
}

export function formatPct(value: number | undefined | null, decimals = 2): string {
  if (value === undefined || value === null) return '—'
  if (isNaN(value)) return '—'
  if (!isFinite(value)) return '∞'
  return `${(value * 100).toFixed(decimals)}%`
}
