import type { OHLCV } from "@/lib/types"

const BASE = "https://paper-api.alpaca.markets"
const DATA_BASE = "https://data.alpaca.markets"

function headers() {
  return {
    "APCA-API-KEY-ID": process.env.ALPACA_API_KEY ?? "",
    "APCA-API-SECRET-KEY": process.env.ALPACA_SECRET_KEY ?? "",
    "Content-Type": "application/json",
  }
}

export async function getAccount() {
  const res = await fetch(`${BASE}/v2/account`, { headers: headers() })
  if (!res.ok) throw new Error(`Alpaca account error: ${res.status}`)
  return res.json()
}

export async function getPositions() {
  const res = await fetch(`${BASE}/v2/positions`, { headers: headers() })
  if (!res.ok) throw new Error(`Alpaca positions error: ${res.status}`)
  return res.json()
}

export async function placeOrder(
  symbol: string,
  qty: number,
  side: "buy" | "sell",
  type: "market" | "limit" = "market"
) {
  const res = await fetch(`${BASE}/v2/orders`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ symbol, qty, side, type, time_in_force: "day" }),
  })
  if (!res.ok) throw new Error(`Alpaca order error: ${res.status}`)
  return res.json()
}

export async function getOrders() {
  const res = await fetch(`${BASE}/v2/orders?status=all&limit=50`, { headers: headers() })
  if (!res.ok) throw new Error(`Alpaca orders error: ${res.status}`)
  return res.json()
}

export async function fetchAlpacaBars(
  symbol: string,
  startDate: string,
  endDate: string
): Promise<OHLCV[]> {
  const url = `${DATA_BASE}/v2/stocks/bars?symbols=${symbol}&start=${startDate}&end=${endDate}&timeframe=1Day&limit=1000`
  const res = await fetch(url, { headers: headers() })
  if (!res.ok) throw new Error(`Alpaca bars error: ${res.status}`)
  const data = await res.json()
  const bars: Array<{ t: string; o: number; h: number; l: number; c: number; v: number }> =
    data.bars?.[symbol] ?? []
  return bars.map((b) => ({
    date: b.t.slice(0, 10),
    open: b.o,
    high: b.h,
    low: b.l,
    close: b.c,
    volume: b.v,
  }))
}

export function isMarketOpen(): boolean {
  const now = new Date()
  // Convert to ET
  const et = new Date(now.toLocaleString("en-US", { timeZone: "America/New_York" }))
  const day = et.getDay()
  const hour = et.getHours()
  const minute = et.getMinutes()
  const time = hour * 60 + minute
  return day >= 1 && day <= 5 && time >= 9 * 60 + 30 && time < 16 * 60
}
