import type { OHLCV } from "@/lib/types"

// ─── Alpha Vantage ────────────────────────────────────────────────────────────

interface AVDailyResponse {
  "Time Series (Daily)"?: Record<
    string,
    {
      "1. open": string
      "2. high": string
      "3. low": string
      "4. close": string
      "6. volume": string
    }
  >
  Note?: string
  Information?: string
}

async function fetchAlphaVantage(
  symbol: string,
  startDate: string,
  endDate: string
): Promise<OHLCV[]> {
  const key = process.env.ALPHA_VANTAGE_KEY!
  const url =
    `https://www.alphavantage.co/query?function=TIME_SERIES_DAILY_ADJUSTED` +
    `&symbol=${encodeURIComponent(symbol)}&outputsize=full&apikey=${key}`

  const res = await fetch(url, { next: { revalidate: 3600 } })
  if (!res.ok) throw new Error(`Alpha Vantage HTTP ${res.status}`)

  const data = (await res.json()) as AVDailyResponse
  if (data.Note) throw new Error(`Alpha Vantage rate limit: ${data.Note}`)
  if (data.Information) throw new Error(`Alpha Vantage: ${data.Information}`)

  const series = data["Time Series (Daily)"]
  if (!series) throw new Error(`No data returned for ${symbol}`)

  return Object.entries(series)
    .filter(([date]) => date >= startDate && date <= endDate)
    .map(([date, v]) => ({
      date,
      open:   parseFloat(v["1. open"]),
      high:   parseFloat(v["2. high"]),
      low:    parseFloat(v["3. low"]),
      close:  parseFloat(v["4. close"]),
      volume: parseInt(v["6. volume"], 10),
    }))
    .sort((a, b) => a.date.localeCompare(b.date))
}

// ─── Deterministic mock (no API key) ─────────────────────────────────────────

/** LCG returning [nextSeed, value 0–1] */
function lcg(seed: number): [number, number] {
  const next = ((seed * 1664525 + 1013904223) | 0) >>> 0
  return [next, next / 0xffffffff]
}

/** Deterministic starting price per symbol ($20–$500) */
function basePrice(symbol: string): number {
  let h = 0
  for (const c of symbol) h = ((h * 31) + c.charCodeAt(0)) & 0xffff
  return 20 + (h % 480)
}

/** Seed from symbol + date string */
function makeSeed(symbol: string, date: string): number {
  let s = 0
  for (const c of symbol + date) s = ((s * 31) + c.charCodeAt(0)) & 0x7fffffff
  return s || 1
}

function generateMock(symbol: string, startDate: string, endDate: string): OHLCV[] {
  const candles: OHLCV[] = []
  let seed = makeSeed(symbol, startDate)
  let price = basePrice(symbol)

  const cur = new Date(startDate + "T12:00:00Z")
  const end = new Date(endDate + "T12:00:00Z")

  while (cur <= end) {
    const dow = cur.getUTCDay()
    if (dow !== 0 && dow !== 6) {
      let r: number
      ;[seed, r] = lcg(seed)
      const dailyReturn = (r - 0.5) * 0.04          // ±2 %

      const open  = price
      const close = Math.max(0.01, price * (1 + dailyReturn))

      let rH: number, rL: number, rV: number
      ;[seed, rH] = lcg(seed)
      ;[seed, rL] = lcg(seed)
      ;[seed, rV] = lcg(seed)

      const high   = Math.max(open, close) * (1 + rH * 0.01)
      const low    = Math.min(open, close) * (1 - rL * 0.01)
      const volume = Math.floor(500_000 + rV * 9_500_000)

      candles.push({
        date:   cur.toISOString().slice(0, 10),
        open:   +open.toFixed(2),
        high:   +high.toFixed(2),
        low:    +low.toFixed(2),
        close:  +close.toFixed(2),
        volume,
      })

      price = close
    }
    cur.setUTCDate(cur.getUTCDate() + 1)
  }

  return candles
}

// ─── Public export ────────────────────────────────────────────────────────────

export async function fetchYahoo(
  symbol: string,
  startDate: string,
  endDate: string
): Promise<OHLCV[]> {
  if (process.env.ALPHA_VANTAGE_KEY) {
    return fetchAlphaVantage(symbol, startDate, endDate)
  }
  return generateMock(symbol, startDate, endDate)
}
