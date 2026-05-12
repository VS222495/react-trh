import type {
  OHLCV,
  Signal,
  Trade,
  EquityPoint,
  BacktestConfig,
  BacktestResult,
} from "@/lib/types"
import { strategies } from "@/lib/strategies"
import { fetchYahoo } from "@/lib/data/yahoo"
import { buildBenchmark } from "./benchmark"
import {
  calcTotalReturn,
  calcSharpeRatio,
  calcMaxDrawdown,
  calcWinRate,
  calcProfitFactor,
} from "./metrics"

export async function runBacktest(config: BacktestConfig): Promise<BacktestResult> {
  const strategy = strategies.find((s) => s.id === config.strategyId)
  if (!strategy) throw new Error(`Strategy not found: ${config.strategyId}`)

  const candles = await fetchYahoo(config.symbol, config.startDate, config.endDate)
  if (candles.length < 2) throw new Error("Insufficient data for backtest")

  const signals = strategy.generate(candles, config.params)
  const signalMap = new Map(signals.map((s) => [s.date, s]))

  const trades: Trade[] = []
  const equityCurve: EquityPoint[] = []
  let cash = config.initialCapital
  let shares = 0
  let entryPrice = 0
  let entryDate = ""

  for (const candle of candles) {
    const signal = signalMap.get(candle.date)

    if (signal?.action === "buy" && shares === 0) {
      const slipped = candle.close * (1 + config.slippage)
      const cost = slipped * Math.floor(cash / slipped)
      const commission = cost * config.commission
      if (cost + commission <= cash) {
        shares = Math.floor(cash / slipped)
        cash -= shares * slipped + commission
        entryPrice = slipped
        entryDate = candle.date
      }
    } else if (signal?.action === "sell" && shares > 0) {
      const slipped = candle.close * (1 - config.slippage)
      const proceeds = shares * slipped
      const commission = proceeds * config.commission
      const pnl = proceeds - commission - shares * entryPrice
      trades.push({
        entryDate,
        exitDate: candle.date,
        entryPrice,
        exitPrice: slipped,
        shares,
        pnl,
        pnlPct: pnl / (shares * entryPrice),
        action: "long",
      })
      cash += proceeds - commission
      shares = 0
      entryPrice = 0
      entryDate = ""
    }

    const equity = cash + shares * candle.close
    equityCurve.push({ date: candle.date, equity })
  }

  // Close any open position at last price
  if (shares > 0) {
    const last = candles[candles.length - 1]
    const slipped = last.close * (1 - config.slippage)
    const proceeds = shares * slipped
    const commission = proceeds * config.commission
    const pnl = proceeds - commission - shares * entryPrice
    trades.push({
      entryDate,
      exitDate: last.date,
      entryPrice,
      exitPrice: slipped,
      shares,
      pnl,
      pnlPct: pnl / (shares * entryPrice),
      action: "long",
    })
  }

  let spyCandles: OHLCV[] = []
  try {
    spyCandles = await fetchYahoo("SPY", config.startDate, config.endDate)
  } catch {
    // benchmark unavailable, use same candles as fallback
    spyCandles = candles
  }
  const benchmark = buildBenchmark(spyCandles, config.initialCapital)

  return {
    trades,
    equityCurve,
    metrics: {
      totalReturn: calcTotalReturn(equityCurve),
      sharpeRatio: calcSharpeRatio(equityCurve),
      maxDrawdown: calcMaxDrawdown(equityCurve),
      winRate: calcWinRate(trades),
      profitFactor: calcProfitFactor(trades),
      totalTrades: trades.length,
    },
    benchmark,
  }
}
