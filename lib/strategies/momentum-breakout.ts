import type { OHLCV, Signal, Strategy } from "@/lib/types"

export const momentumBreakout: Strategy = {
  id: "momentum-breakout",
  name: "Momentum Breakout",
  difficulty: "intermediate",
  description:
    "Donchian Channel breakout: buy on N-day high breakout, sell on N-day low breakdown.",
  params: [
    { name: "lookback", label: "Lookback period", type: "number", default: 20, min: 5, max: 100, step: 5 },
  ],
  generate(candles: OHLCV[], params: Record<string, number | string>): Signal[] {
    const lookback = Number(params.lookback ?? 20)
    const signals: Signal[] = []

    for (let i = lookback; i < candles.length; i++) {
      const window = candles.slice(i - lookback, i)
      const highN = Math.max(...window.map((c) => c.high))
      const lowN = Math.min(...window.map((c) => c.low))
      const cur = candles[i]

      if (cur.close > highN) {
        signals.push({ date: cur.date, action: "buy", strength: (cur.close - highN) / highN })
      } else if (cur.close < lowN) {
        signals.push({ date: cur.date, action: "sell", strength: (lowN - cur.close) / lowN })
      }
    }
    return signals
  },
}
