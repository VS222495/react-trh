import type { Trade, EquityPoint } from "@/lib/types"

const RISK_FREE_RATE = 0.05
const TRADING_DAYS = 252

export function calcTotalReturn(equityCurve: EquityPoint[]): number {
  if (equityCurve.length < 2) return 0
  const first = equityCurve[0].equity
  const last = equityCurve[equityCurve.length - 1].equity
  return (last - first) / first
}

export function calcSharpeRatio(equityCurve: EquityPoint[]): number {
  if (equityCurve.length < 2) return 0
  const returns: number[] = []
  for (let i = 1; i < equityCurve.length; i++) {
    const r = (equityCurve[i].equity - equityCurve[i - 1].equity) / equityCurve[i - 1].equity
    returns.push(r)
  }
  const mean = returns.reduce((a, b) => a + b, 0) / returns.length
  const variance = returns.reduce((a, b) => a + (b - mean) ** 2, 0) / returns.length
  const std = Math.sqrt(variance)
  if (std === 0) return 0
  const dailyRFR = RISK_FREE_RATE / TRADING_DAYS
  return ((mean - dailyRFR) / std) * Math.sqrt(TRADING_DAYS)
}

export function calcMaxDrawdown(equityCurve: EquityPoint[]): number {
  let peak = -Infinity
  let maxDD = 0
  for (const { equity } of equityCurve) {
    if (equity > peak) peak = equity
    const dd = (peak - equity) / peak
    if (dd > maxDD) maxDD = dd
  }
  return maxDD
}

export function calcWinRate(trades: Trade[]): number {
  if (trades.length === 0) return 0
  const wins = trades.filter((t) => t.pnl > 0).length
  return wins / trades.length
}

export function calcProfitFactor(trades: Trade[]): number {
  const gross = trades.reduce((a, t) => (t.pnl > 0 ? a + t.pnl : a), 0)
  const loss = trades.reduce((a, t) => (t.pnl < 0 ? a + Math.abs(t.pnl) : a), 0)
  if (loss === 0) return gross > 0 ? Infinity : 0
  return gross / loss
}
