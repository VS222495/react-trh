import { NextRequest } from "next/server"

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const symbol = searchParams.get("symbol")
  if (!symbol) return Response.json({ error: "Missing symbol" }, { status: 400 })

  const apiKey = process.env.ALPHA_VANTAGE_KEY
  if (!apiKey) return Response.json({ error: "ALPHA_VANTAGE_KEY not configured" }, { status: 500 })

  try {
    const url = `https://www.alphavantage.co/query?function=NEWS_SENTIMENT&tickers=${symbol}&apikey=${apiKey}&limit=20`
    const res = await fetch(url, { next: { revalidate: 300 } })
    if (!res.ok) throw new Error(`Alpha Vantage error: ${res.status}`)

    const data = await res.json() as {
      feed?: Array<{
        title: string
        url: string
        source: string
        time_published: string
        summary: string
        ticker_sentiment?: Array<{ ticker: string; ticker_sentiment_score: string; ticker_sentiment_label: string }>
        overall_sentiment_score: number
        overall_sentiment_label: string
      }>
    }

    const feed = (data.feed ?? []).map((item) => ({
      title: item.title,
      url: item.url,
      source: item.source,
      publishedAt: formatAVDate(item.time_published),
      summary: item.summary,
      tickers: (item.ticker_sentiment ?? []).map((t) => t.ticker),
      sentimentScore: item.overall_sentiment_score,
      sentimentLabel: item.overall_sentiment_label,
    }))

    return Response.json({ feed })
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error"
    return Response.json({ error: message }, { status: 500 })
  }
}

// Alpha Vantage format: "20240115T123000" → ISO
function formatAVDate(s: string): string {
  try {
    const y = s.slice(0, 4), mo = s.slice(4, 6), d = s.slice(6, 8)
    const h = s.slice(9, 11), mi = s.slice(11, 13), sec = s.slice(13, 15)
    return `${y}-${mo}-${d}T${h}:${mi}:${sec}Z`
  } catch {
    return new Date().toISOString()
  }
}
