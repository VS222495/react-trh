import type { OHLCV, Signal, Strategy } from "@/lib/types"

function calcRSI(candles: OHLCV[], period: number, index: number): number {
  if (index < period) return NaN
  let gains = 0
  let losses = 0
  for (let i = index - period + 1; i <= index; i++) {
    const change = candles[i].close - candles[i - 1].close
    if (change > 0) gains += change
    else losses -= change
  }
  const avgGain = gains / period
  const avgLoss = losses / period
  if (avgLoss === 0) return 100
  const rs = avgGain / avgLoss
  return 100 - 100 / (1 + rs)
}

export const rsiMeanReversion: Strategy = {
  id: "rsi-mean-reversion",
  name: "RSI Mean Reversion",
  difficulty: "beginner",
  description: "Buy when RSI is oversold (< 30), sell when overbought (> 70). Fades extreme moves.",
  params: [
    { name: "period", label: "RSI period", type: "number", default: 14, min: 5, max: 50, step: 1 },
    { name: "oversold", label: "Oversold threshold", type: "number", default: 30, min: 10, max: 45, step: 1 },
    { name: "overbought", label: "Overbought threshold", type: "number", default: 70, min: 55, max: 90, step: 1 },
  ],
  generate(candles: OHLCV[], params: Record<string, number | string>): Signal[] {
    const period = Number(params.period ?? 14)
    const oversold = Number(params.oversold ?? 30)
    const overbought = Number(params.overbought ?? 70)
    const signals: Signal[] = []

    for (let i = period; i < candles.length; i++) {
      const rsi = calcRSI(candles, period, i)
      if (isNaN(rsi)) continue
      if (rsi < oversold) {
        signals.push({ date: candles[i].date, action: "buy", strength: (oversold - rsi) / oversold })
      } else if (rsi > overbought) {
        signals.push({ date: candles[i].date, action: "sell", strength: (rsi - overbought) / (100 - overbought) })
      }
    }
    return signals
  },
}
