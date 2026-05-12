import type { OHLCV, Signal, Strategy } from "@/lib/types"

export const newsSentiment: Strategy = {
  id: "news-sentiment",
  name: "News Sentiment",
  difficulty: "advanced",
  description:
    "Alpha Vantage news sentiment. Score > 0.3 = buy, < -0.3 = sell. Best used with paper trading.",
  params: [
    { name: "buyThreshold", label: "Buy threshold", type: "number", default: 0.3, min: 0.1, max: 0.9, step: 0.05 },
    { name: "sellThreshold", label: "Sell threshold", type: "number", default: -0.3, min: -0.9, max: -0.1, step: 0.05 },
  ],
  // In backtesting mode we generate no signals (requires live API)
  generate(_candles: OHLCV[], _params: Record<string, number | string>): Signal[] {
    return []
  },
}

export async function fetchSentimentSignal(
  symbol: string,
  apiKey: string
): Promise<{ score: number; action: "buy" | "sell" | "hold" }> {
  const url = `https://www.alphavantage.co/query?function=NEWS_SENTIMENT&tickers=${symbol}&apikey=${apiKey}`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Alpha Vantage error: ${res.status}`)
  const data = await res.json() as {
    feed?: Array<{ overall_sentiment_score: number }>
  }

  const feed = data.feed ?? []
  if (feed.length === 0) return { score: 0, action: "hold" }

  const avg = feed.slice(0, 10).reduce((a, b) => a + b.overall_sentiment_score, 0) / Math.min(feed.length, 10)
  const action = avg > 0.3 ? "buy" : avg < -0.3 ? "sell" : "hold"
  return { score: avg, action }
}
