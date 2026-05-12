import type { OHLCV } from "@/lib/types"

const BASE = "https://api.binance.com"

type BinanceKline = [
  number, // open time
  string, // open
  string, // high
  string, // low
  string, // close
  string, // volume
  ...unknown[]
]

export async function fetchBinance(
  symbol: string,
  startDate: string,
  endDate: string,
  interval: "1d" | "1h" = "1d"
): Promise<OHLCV[]> {
  const startMs = new Date(startDate).getTime()
  const endMs = new Date(endDate).getTime()

  const url = `${BASE}/api/v3/klines?symbol=${symbol}&interval=${interval}&startTime=${startMs}&endTime=${endMs}&limit=1000`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Binance fetch failed: ${res.status}`)

  const data = (await res.json()) as BinanceKline[]
  return data.map((k) => ({
    date: new Date(k[0]).toISOString().slice(0, 10),
    open: parseFloat(k[1] as string),
    high: parseFloat(k[2] as string),
    low: parseFloat(k[3] as string),
    close: parseFloat(k[4] as string),
    volume: parseFloat(k[5] as string),
  }))
}

export const CRYPTO_SYMBOLS = [
  { symbol: "BTCUSDT", name: "Bitcoin" },
  { symbol: "ETHUSDT", name: "Ethereum" },
  { symbol: "SOLUSDT", name: "Solana" },
  { symbol: "BNBUSDT", name: "BNB" },
]
