import type { OHLCV, Signal, Strategy } from "@/lib/types"

function zScore(spread: number[], index: number, window: number): number {
  if (index < window) return NaN
  const slice = spread.slice(index - window, index)
  const mean = slice.reduce((a, b) => a + b, 0) / slice.length
  const variance = slice.reduce((a, b) => a + (b - mean) ** 2, 0) / slice.length
  const std = Math.sqrt(variance)
  if (std === 0) return 0
  return (spread[index] - mean) / std
}

export const pairsTrading: Strategy = {
  id: "pairs-trading",
  name: "Pairs Trading",
  difficulty: "intermediate",
  description:
    "Stat-arb on log-price spread. Enter when |z-score| > entryZ, exit when |z-score| < exitZ.",
  params: [
    { name: "window", label: "Rolling window", type: "number", default: 30, min: 10, max: 120, step: 5 },
    { name: "entryZ", label: "Entry z-score", type: "number", default: 2, min: 1, max: 4, step: 0.5 },
    { name: "exitZ", label: "Exit z-score", type: "number", default: 0.5, min: 0, max: 1.5, step: 0.25 },
  ],
  // For backtesting we treat spread as log(close/prev_close) z-score of the single series
  generate(candles: OHLCV[], params: Record<string, number | string>): Signal[] {
    const window = Number(params.window ?? 30)
    const entryZ = Number(params.entryZ ?? 2)
    const exitZ = Number(params.exitZ ?? 0.5)

    const logReturns = candles.map((c, i) =>
      i === 0 ? 0 : Math.log(c.close / candles[i - 1].close)
    )

    const signals: Signal[] = []
    let inPosition = false

    for (let i = window; i < candles.length; i++) {
      const z = zScore(logReturns, i, window)
      if (isNaN(z)) continue

      if (!inPosition && Math.abs(z) > entryZ) {
        signals.push({
          date: candles[i].date,
          action: z < 0 ? "buy" : "sell",
          strength: Math.abs(z) / entryZ,
        })
        inPosition = true
      } else if (inPosition && Math.abs(z) < exitZ) {
        signals.push({ date: candles[i].date, action: "sell", strength: 1 })
        inPosition = false
      }
    }
    return signals
  },
}
