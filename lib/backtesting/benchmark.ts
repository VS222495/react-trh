import type { OHLCV, EquityPoint } from "@/lib/types"
import { calcTotalReturn, calcSharpeRatio, calcMaxDrawdown } from "./metrics"

export function buildBenchmark(
  candles: OHLCV[],
  initialCapital: number
): {
  totalReturn: number
  sharpeRatio: number
  maxDrawdown: number
  equityCurve: EquityPoint[]
} {
  if (candles.length === 0) {
    return { totalReturn: 0, sharpeRatio: 0, maxDrawdown: 0, equityCurve: [] }
  }
  const startPrice = candles[0].close
  const shares = initialCapital / startPrice
  const equityCurve: EquityPoint[] = candles.map((c) => ({
    date: c.date,
    equity: shares * c.close,
  }))
  return {
    totalReturn: calcTotalReturn(equityCurve),
    sharpeRatio: calcSharpeRatio(equityCurve),
    maxDrawdown: calcMaxDrawdown(equityCurve),
    equityCurve,
  }
}
