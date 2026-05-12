"use client"

import { useState, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { strategies } from "@/lib/strategies"
import { StrategyConfig } from "@/components/strategies/StrategyConfig"
import { EquityCurve } from "@/components/charts/EquityCurve"
import { DrawdownChart } from "@/components/charts/DrawdownChart"
import { MetricsPanel } from "@/components/MetricsPanel"
import { TradeLog } from "@/components/portfolio/TradeLog"
import type { BacktestResult, BacktestConfig } from "@/lib/types"
import { BarChart2, AlertCircle, Loader2 } from "lucide-react"

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-64 text-center space-y-2">
      <BarChart2 size={32} className="text-zinc-700" />
      <p className="text-zinc-500 text-sm font-medium">Configure and run a backtest</p>
      <p className="text-zinc-700 text-xs max-w-xs">
        Select a strategy, pick a symbol and date range, then click Run Backtest.
      </p>
    </div>
  )
}

function BacktestContent() {
  const searchParams = useSearchParams()
  const defaultId = searchParams.get("strategy") ?? strategies[0].id
  const [selectedId, setSelectedId] = useState(defaultId)
  const [result, setResult] = useState<BacktestResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const strategy = strategies.find((s) => s.id === selectedId) ?? strategies[0]

  async function handleRun(config: Omit<BacktestConfig, "strategy">) {
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const res = await fetch("/api/backtest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      })
      const data = await res.json() as BacktestResult & { error?: string }
      if (data.error) throw new Error(data.error)
      setResult(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Backtest failed")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-lg font-semibold text-zinc-100">Backtest</h1>
        <p className="text-xs text-zinc-500 mt-0.5">
          Event-driven simulation — slippage, commission, S&P 500 benchmark.
        </p>
      </div>

      {/* Strategy tabs */}
      <div className="flex gap-1.5 flex-wrap">
        {strategies.map((s) => {
          const DIFF_COLOR = {
            beginner:     "border-emerald-900/60 text-emerald-400",
            intermediate: "border-amber-900/60  text-amber-400",
            advanced:     "border-red-900/60    text-red-400",
          }[s.difficulty]
          return (
            <button
              key={s.id}
              onClick={() => setSelectedId(s.id)}
              className={`text-xs px-3 py-1.5 rounded-lg border transition-all duration-150 ${
                selectedId === s.id
                  ? "bg-white/[0.06] border-[#2e2e34] text-zinc-100"
                  : `border-[#1f1f23] ${DIFF_COLOR} hover:border-[#2e2e34] hover:text-zinc-200 opacity-60 hover:opacity-100`
              }`}
            >
              {s.name}
            </button>
          )
        })}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[360px_1fr]">
        {/* Config panel */}
        <div className="xl:sticky xl:top-6 xl:self-start">
          <StrategyConfig strategy={strategy} onRun={handleRun} loading={loading} />
        </div>

        {/* Results */}
        <div className="space-y-4">
          {error && (
            <div className="flex items-start gap-2.5 bg-red-950/30 border border-red-900/40 rounded-xl p-4 text-red-300 text-sm">
              <AlertCircle size={15} className="shrink-0 mt-0.5" />
              {error}
            </div>
          )}

          {loading && (
            <div className="flex items-center justify-center gap-2 h-52 text-zinc-500 text-sm">
              <Loader2 size={16} className="animate-spin" />
              Running backtest…
            </div>
          )}

          {!loading && !result && !error && <EmptyState />}

          {result && (
            <div className="space-y-4 animate-fade-in">
              <MetricsPanel metrics={result.metrics} benchmark={result.benchmark} />

              <div className="bg-[#111113] border border-[#1f1f23] rounded-xl p-4">
                <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wide mb-3">
                  Equity Curve vs S&P 500
                </h3>
                <EquityCurve
                  strategy={result.equityCurve}
                  benchmark={result.benchmark.equityCurve}
                  strategyName={strategy.name}
                />
              </div>

              <div className="bg-[#111113] border border-[#1f1f23] rounded-xl p-4">
                <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wide mb-3">
                  Drawdown
                </h3>
                <DrawdownChart equityCurve={result.equityCurve} />
              </div>

              <div className="bg-[#111113] border border-[#1f1f23] rounded-xl p-4">
                <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wide mb-3">
                  Trade Log
                  <span className="ml-2 text-zinc-600 normal-case font-normal">
                    {result.trades.length} trades
                  </span>
                </h3>
                <TradeLog trades={result.trades} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function BacktestPage() {
  return (
    <Suspense>
      <BacktestContent />
    </Suspense>
  )
}
