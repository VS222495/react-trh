"use client"

import { useEffect, useState } from "react"
import { Newspaper, TrendingUp, TrendingDown, Minus, ExternalLink } from "lucide-react"

interface NewsItem {
  title: string
  url: string
  source: string
  publishedAt: string
  summary: string
  tickers: string[]
  sentimentScore: number
  sentimentLabel: "Bullish" | "Somewhat-Bullish" | "Neutral" | "Somewhat-Bearish" | "Bearish"
}

interface Props {
  symbols?: string[]
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const h = Math.floor(diff / 3_600_000)
  const m = Math.floor(diff / 60_000)
  if (h >= 24) return `${Math.floor(h / 24)}d ago`
  if (h >= 1) return `${h}h ago`
  return `${m}m ago`
}

function SentimentIcon({ label }: { label: NewsItem["sentimentLabel"] }) {
  if (label === "Bullish" || label === "Somewhat-Bullish")
    return <TrendingUp size={13} className="text-emerald-400" />
  if (label === "Bearish" || label === "Somewhat-Bearish")
    return <TrendingDown size={13} className="text-red-400" />
  return <Minus size={13} className="text-zinc-500" />
}

function sentimentColor(s: number) {
  if (s > 0.15) return "text-emerald-400"
  if (s < -0.15) return "text-red-400"
  return "text-zinc-500"
}

export function NewsFeed({ symbols = ["AAPL", "MSFT", "SPY"] }: Props) {
  const [items, setItems] = useState<NewsItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const sym = symbols[0]
    fetch(`/api/news?symbol=${sym}`)
      .then((r) => r.json())
      .then((d: { feed?: NewsItem[]; error?: string }) => {
        if (d.error) throw new Error(d.error)
        setItems(d.feed ?? [])
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false))
  }, [symbols])

  return (
    <div className="bg-[#111113] border border-[#1f1f23] rounded-xl overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-3 border-b border-[#1f1f23]">
        <Newspaper size={14} className="text-zinc-500" />
        <h3 className="text-sm font-medium text-zinc-300">News Sentiment</h3>
        <div className="flex gap-1 ml-auto">
          {symbols.map((s) => (
            <span key={s} className="text-[10px] font-mono bg-zinc-800 border border-zinc-700 rounded px-1.5 py-0.5 text-zinc-400">
              {s}
            </span>
          ))}
        </div>
      </div>

      <div className="divide-y divide-[#1a1a1e]">
        {loading &&
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="px-4 py-3 space-y-2">
              <div className="skeleton h-4 w-3/4" />
              <div className="skeleton h-3 w-1/2" />
            </div>
          ))}

        {error && (
          <div className="px-4 py-6 text-center text-zinc-500 text-sm">
            {error.includes("ALPHA_VANTAGE") ? (
              <span>Add <code className="text-violet-400">ALPHA_VANTAGE_KEY</code> to .env.local to enable news</span>
            ) : (
              error
            )}
          </div>
        )}

        {!loading && !error && items.length === 0 && (
          <div className="px-4 py-6 text-center text-zinc-500 text-sm">No recent news</div>
        )}

        {items.slice(0, 8).map((item, i) => (
          <a
            key={i}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex gap-3 px-4 py-3 hover:bg-white/[0.02] transition-colors group"
          >
            <div className="pt-0.5 shrink-0">
              <SentimentIcon label={item.sentimentLabel} />
            </div>
            <div className="flex-1 min-w-0 space-y-1">
              <p className="text-sm text-zinc-200 leading-snug line-clamp-2 group-hover:text-white transition-colors">
                {item.title}
              </p>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs text-zinc-600">{item.source}</span>
                <span className="text-zinc-800">·</span>
                <span className="text-xs text-zinc-600">{timeAgo(item.publishedAt)}</span>
                {item.tickers.slice(0, 3).map((t) => (
                  <span key={t} className="text-[10px] font-mono text-zinc-500 bg-zinc-800/60 rounded px-1">
                    {t}
                  </span>
                ))}
                <span className={`ml-auto text-xs font-mono font-medium ${sentimentColor(item.sentimentScore)}`}>
                  {item.sentimentScore > 0 ? "+" : ""}{item.sentimentScore.toFixed(2)}
                </span>
              </div>
            </div>
            <ExternalLink size={12} className="text-zinc-700 group-hover:text-zinc-500 shrink-0 mt-1 transition-colors" />
          </a>
        ))}
      </div>
    </div>
  )
}
