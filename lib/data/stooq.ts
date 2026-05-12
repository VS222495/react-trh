import type { OHLCV } from "@/lib/types"

// Czech stocks on Stooq use .pl suffix, e.g. cez.pl, komb.pl
export async function fetchStooq(symbol: string, startDate: string, endDate: string): Promise<OHLCV[]> {
  const start = startDate.replace(/-/g, "")
  const end = endDate.replace(/-/g, "")
  const url = `https://stooq.com/q/d/l/?s=${symbol}&d1=${start}&d2=${end}&i=d`

  const res = await fetch(url)
  if (!res.ok) throw new Error(`Stooq fetch failed: ${res.status}`)

  const text = await res.text()
  const lines = text.trim().split("\n")
  if (lines.length < 2) throw new Error("No data from Stooq")

  // CSV header: Date,Open,High,Low,Close,Volume
  return lines
    .slice(1)
    .map((line) => {
      const [date, open, high, low, close, volume] = line.split(",")
      return {
        date,
        open: parseFloat(open),
        high: parseFloat(high),
        low: parseFloat(low),
        close: parseFloat(close),
        volume: parseFloat(volume ?? "0"),
      }
    })
    .filter((c) => !isNaN(c.close))
    .sort((a, b) => a.date.localeCompare(b.date))
}

export const CZECH_SYMBOLS = [
  { symbol: "cez.pl", name: "ČEZ" },
  { symbol: "komb.pl", name: "Komerční banka" },
  { symbol: "monet.pl", name: "Moneta Money Bank" },
  { symbol: "erbag.pl", name: "ERBAG" },
]
