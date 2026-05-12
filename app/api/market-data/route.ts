import { NextRequest } from "next/server"
import { fetchYahoo } from "@/lib/data/yahoo"
import { fetchStooq } from "@/lib/data/stooq"
import { fetchBinance } from "@/lib/data/binance"

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const symbol = searchParams.get("symbol")
  const start = searchParams.get("start")
  const end = searchParams.get("end")
  const source = searchParams.get("source") ?? "yahoo"

  if (!symbol || !start || !end) {
    return Response.json({ error: "Missing symbol, start, or end" }, { status: 400 })
  }

  try {
    let candles
    if (source === "stooq") {
      candles = await fetchStooq(symbol, start, end)
    } else if (source === "binance") {
      candles = await fetchBinance(symbol, start, end)
    } else {
      candles = await fetchYahoo(symbol, start, end)
    }
    return Response.json({ candles })
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error"
    return Response.json({ error: message }, { status: 500 })
  }
}
