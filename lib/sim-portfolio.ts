export interface SimPosition {
  symbol: string
  qty: number
  avgPrice: number
  currentPrice: number
  entryDate: string
}

export interface SimTrade {
  id: string
  symbol: string
  side: "buy" | "sell"
  qty: number
  price: number
  date: string
}

export const INITIAL_CASH = 100_000
