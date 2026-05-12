import type { OHLCV, Signal, Strategy } from "@/lib/types"

function sma(candles: OHLCV[], period: number, index: number): number {
  if (index < period - 1) return NaN
  let sum = 0
  for (let i = index - period + 1; i <= index; i++) sum += candles[i].close
  return sum / period
}

export const maCrossover: Strategy = {
  id: "ma-crossover",
  name: "Moving Average Crossover",
  difficulty: "beginner",
  description:
    "Golden cross (SMA fast crosses above SMA slow) = buy. Death cross = sell. Classic trend-following.",
  params: [
    { name: "fast", label: "Fast period", type: "number", default: 50, min: 5, max: 100, step: 5 },
    { name: "slow", label: "Slow period", type: "number", default: 200, min: 50, max: 400, step: 10 },
  ],
  generate(candles: OHLCV[], params: Record<string, number | string>): Signal[] {
    const fast = Number(params.fast ?? 50)
    const slow = Number(params.slow ?? 200)
    const signals: Signal[] = []
    let prevFastAbove: boolean | null = null

    for (let i = 0; i < candles.length; i++) {
      const f = sma(candles, fast, i)
      const s = sma(candles, slow, i)
      if (isNaN(f) || isNaN(s)) continue

      const fastAbove = f > s
      if (prevFastAbove !== null && fastAbove !== prevFastAbove) {
        signals.push({
          date: candles[i].date,
          action: fastAbove ? "buy" : "sell",
          strength: Math.abs(f - s) / s,
        })
      }
      prevFastAbove = fastAbove
    }
    return signals
  },
}
