"use client"

import { useEffect, useState } from "react"
import { DollarSign, TrendingUp, Briefcase, Activity } from "lucide-react"
import { StatCard } from "@/components/StatCard"
import { MiniChart } from "@/components/charts/MiniChart"
import { NewsFeed } from "@/components/NewsFeed"
import { strategies } from "@/lib/strategies"
import { StrategyCard } from "@/components/strategies/StrategyCard"
import type { OHLCV } from "@/lib/types"

const WATCH = [
  { sym: "SPY",     name: "S&P 500",  color: "#6366f1" },
  { sym: "QQQ",     name: "Nasdaq",   color: "#22c55e" },
  { sym: "BTC-USD", name: "Bitcoin",  color: "#f59e0b" },
  { sym: "AAPL",    name: "Apple",    color: "#3b82f6" },
]

interface Quote { close: number; chg: number; history: number[] }

export default function DashboardPage() {
  const [quotes, setQuotes] = useState<Record<string, Quote>>({})
  const [loadingQuotes, setLoadingQuotes] = useState(true)

  useEffect(() => {
    async function load() {
      const end = new Date().toISOString().slice(0, 10)
      const start = new Date(Date.now() - 30 * 86_400_000).toISOString().slice(0, 10)
      const results = await Promise.allSettled(
        WATCH.map((w) =>
          fetch(`/api/market-data?symbol=${w.sym}&start=${start}&end=${end}`)
            .then((r) => r.json() as Promise<{ candles?: OHLCV[] }>)
            .then((d) => {
              const c = d.candles ?? []
              if (c.length < 2) return { sym: w.sym, q: null }
              const last = c[c.length - 1]
              const prev = c[c.length - 2]
              return {
                sym: w.sym,
                q: {
                  close: last.close,
                  chg: ((last.close - prev.close) / prev.close) * 100,
                  history: c.map((x) => x.close),
                },
              }
            })
        )
      )
      const map: Record<string, Quote> = {}
      for (const r of results)
        if (r.status === "fulfilled" && r.value.q) map[r.value.sym] = r.value.q
      setQuotes(map)
      setLoadingQuotes(false)
    }
    load()
  }, [])

  function portfolioEquity() {
    // Approximate from SPY history as a stand-in for demo
    return quotes["SPY"]?.history ?? []
  }

  const equity = portfolioEquity()
  const totalReturn = equity.length >= 2
    ? ((equity[equity.length - 1] - equity[0]) / equity[0]) * 100
    : null

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page title */}
      <div>
        <h1 className="text-lg font-semibold text-zinc-100">Dashboard</h1>
        <p className="text-xs text-zinc-500 mt-0.5">
          {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
        </p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Portfolio Value"
          value={loadingQuotes ? "—" : "$10,000.00"}
          sub="Paper account"
          trend="neutral"
          icon={<DollarSign size={14} />}
          loading={false}
        />
        <StatCard
          label="Daily P&L"
          value={
            quotes["SPY"]
              ? `${quotes["SPY"].chg >= 0 ? "+" : ""}${((quotes["SPY"].chg / 100) * 10000).toFixed(2)}`
              : "—"
          }
          sub={quotes["SPY"] ? `${quotes["SPY"].chg >= 0 ? "+" : ""}${quotes["SPY"].chg.toFixed(2)}%` : undefined}
          trend={quotes["SPY"] ? (quotes["SPY"].chg >= 0 ? "up" : "down") : "neutral"}
          icon={<TrendingUp size={14} />}
          loading={loadingQuotes}
        />
        <StatCard
          label="Open Positions"
          value="0"
          sub="Configure Alpaca API"
          trend="neutral"
          icon={<Briefcase size={14} />}
        />
        <StatCard
          label="30d Return"
          value={totalReturn != null ? `${totalReturn >= 0 ? "+" : ""}${totalReturn.toFixed(2)}%` : "—"}
          sub="S&P 500 benchmark"
          trend={totalReturn != null ? (totalReturn >= 0 ? "up" : "down") : "neutral"}
          icon={<Activity size={14} />}
          loading={loadingQuotes}
        />
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        {/* Equity curve */}
        <div className="lg:col-span-3 bg-[#111113] border border-[#1f1f23] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-zinc-300">Portfolio (30d)</h3>
            <span className="text-[11px] text-zinc-600">SPY proxy</span>
          </div>
          {loadingQuotes ? (
            <div className="skeleton h-28 w-full" />
          ) : equity.length > 0 ? (
            <MiniChart data={equity} color="#6366f1" height={112} />
          ) : (
            <div className="h-28 flex items-center justify-center text-zinc-600 text-xs">No data</div>
          )}
        </div>

        {/* Watchlist */}
        <div className="lg:col-span-2 bg-[#111113] border border-[#1f1f23] rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-[#1f1f23]">
            <h3 className="text-sm font-medium text-zinc-300">Watchlist</h3>
          </div>
          <div className="divide-y divide-[#1a1a1e]">
            {WATCH.map((w) => {
              const q = quotes[w.sym]
              const up = q ? q.chg >= 0 : null
              return (
                <div key={w.sym} className="flex items-center gap-3 px-4 py-2.5">
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-medium text-zinc-200">{w.sym}</div>
                    <div className="text-[11px] text-zinc-600">{w.name}</div>
                  </div>
                  {loadingQuotes ? (
                    <div className="skeleton h-8 w-20 rounded" />
                  ) : q ? (
                    <>
                      <div className="w-16 shrink-0">
                        <MiniChart data={q.history.slice(-14)} color={w.color} height={32} />
                      </div>
                      <div className="text-right">
                        <div className="text-xs font-mono text-zinc-200">
                          {q.close >= 1000
                            ? `$${(q.close / 1000).toFixed(2)}k`
                            : `$${q.close.toFixed(2)}`}
                        </div>
                        <div className={`text-[11px] font-mono ${up ? "text-emerald-400" : "text-red-400"}`}>
                          {up ? "+" : ""}{q.chg.toFixed(2)}%
                        </div>
                      </div>
                    </>
                  ) : (
                    <span className="text-zinc-600 text-xs">—</span>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Active strategies */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium text-zinc-300">Strategies</h3>
          <a href="/strategies" className="text-xs text-violet-400 hover:text-violet-300 transition-colors">
            View all →
          </a>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {strategies.slice(0, 3).map((s) => (
            <StrategyCard key={s.id} strategy={s} />
          ))}
        </div>
      </div>

      {/* News */}
      <NewsFeed symbols={["AAPL", "MSFT", "SPY"]} />
    </div>
  )
}
