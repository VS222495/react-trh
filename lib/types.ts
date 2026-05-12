export interface OHLCV {
  date: string
  open: number
  high: number
  low: number
  close: number
  volume: number
}

export type Signal = {
  date: string
  action: "buy" | "sell" | "hold"
  strength?: number
}

export interface StrategyParam {
  name: string
  label: string
  type: "number" | "select"
  default: number | string
  min?: number
  max?: number
  step?: number
  options?: string[]
}

export interface Strategy {
  id: string
  name: string
  difficulty: "beginner" | "intermediate" | "advanced"
  description: string
  params: StrategyParam[]
  generate(candles: OHLCV[], params: Record<string, number | string>): Signal[]
}

export interface Trade {
  entryDate: string
  exitDate: string
  entryPrice: number
  exitPrice: number
  shares: number
  pnl: number
  pnlPct: number
  action: "long" | "short"
}

export interface EquityPoint {
  date: string
  equity: number
}

export interface BacktestConfig {
  strategyId: string
  symbol: string
  startDate: string
  endDate: string
  initialCapital: number
  commission: number
  slippage: number
  params: Record<string, number | string>
}

export interface BacktestMetrics {
  totalReturn: number
  sharpeRatio: number
  maxDrawdown: number
  winRate: number
  profitFactor: number
  totalTrades: number
}

export interface BacktestResult {
  trades: Trade[]
  equityCurve: EquityPoint[]
  metrics: BacktestMetrics
  benchmark: {
    totalReturn: number
    sharpeRatio: number
    maxDrawdown: number
    equityCurve: EquityPoint[]
  }
}

export interface Position {
  symbol: string
  shares: number
  entryPrice: number
  currentPrice: number
  unrealizedPnl: number
  unrealizedPnlPct: number
  entryDate: string
}

export interface PaperTrade {
  id: string
  symbol: string
  action: "buy" | "sell"
  shares: number
  price: number
  date: string
  total: number
}
