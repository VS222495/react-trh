"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"
import type { Strategy, BacktestConfig } from "@/lib/types"

interface Props {
  strategy: Strategy
  onRun: (config: Omit<BacktestConfig, "strategy">) => void
  loading?: boolean
}

const POPULAR = ["AAPL", "MSFT", "NVDA", "TSLA", "SPY", "QQQ", "BTC-USD", "ETH-USD"]

export function StrategyConfig({ strategy, onRun, loading }: Props) {
  const [params, setParams] = useState<Record<string, number | string>>(
    Object.fromEntries(strategy.params.map((p) => [p.name, p.default]))
  )
  const [symbol, setSymbol] = useState("SPY")
  const [startDate, setStartDate] = useState("2020-01-01")
  const [endDate, setEndDate] = useState(new Date().toISOString().slice(0, 10))
  const [initialCapital, setInitialCapital] = useState(10_000)
  const [commission, setCommission] = useState(0.001)

  function handleRun() {
    onRun({ strategyId: strategy.id, symbol, startDate, endDate, initialCapital, commission, slippage: 0.0005, params })
  }

  return (
    <div className="bg-[#111113] border border-[#1f1f23] rounded-xl p-5 space-y-5">
      {/* Symbol */}
      <div className="space-y-2">
        <label className="text-xs text-zinc-500 font-medium">Symbol</label>
        <div className="flex flex-wrap gap-1.5 mb-2">
          {POPULAR.map((s) => (
            <button
              key={s}
              onClick={() => setSymbol(s)}
              className={`text-[11px] px-2 py-0.5 rounded border transition-colors font-mono ${
                symbol === s
                  ? "bg-violet-600/20 border-violet-700/60 text-violet-300"
                  : "border-[#2a2a30] text-zinc-600 hover:text-zinc-300 hover:border-[#3a3a42]"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
        <input
          type="text"
          value={symbol}
          onChange={(e) => setSymbol(e.target.value.toUpperCase())}
          placeholder="Custom ticker…"
          className="w-full bg-[#1a1a1e] border border-[#2a2a30] rounded-lg px-3 py-2 text-sm text-zinc-100 font-mono focus:outline-none focus:border-violet-700 transition-colors"
        />
      </div>

      {/* Date range */}
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1.5">
          <label className="text-xs text-zinc-500">Start</label>
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)}
            className="w-full bg-[#1a1a1e] border border-[#2a2a30] rounded-lg px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:border-violet-700 transition-colors" />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs text-zinc-500">End</label>
          <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)}
            className="w-full bg-[#1a1a1e] border border-[#2a2a30] rounded-lg px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:border-violet-700 transition-colors" />
        </div>
      </div>

      {/* Capital & commission */}
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1.5">
          <label className="text-xs text-zinc-500">Capital ($)</label>
          <input type="number" value={initialCapital} onChange={(e) => setInitialCapital(Number(e.target.value))}
            className="w-full bg-[#1a1a1e] border border-[#2a2a30] rounded-lg px-3 py-2 text-sm text-zinc-100 font-mono focus:outline-none focus:border-violet-700 transition-colors" />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs text-zinc-500">Commission (%)</label>
          <input type="number" value={commission * 100} step={0.01} onChange={(e) => setCommission(Number(e.target.value) / 100)}
            className="w-full bg-[#1a1a1e] border border-[#2a2a30] rounded-lg px-3 py-2 text-sm text-zinc-100 font-mono focus:outline-none focus:border-violet-700 transition-colors" />
        </div>
      </div>

      {/* Strategy params */}
      {strategy.params.length > 0 && (
        <div className="space-y-3 pt-1 border-t border-[#1f1f23]">
          <p className="text-[11px] font-semibold text-zinc-600 uppercase tracking-widest pt-2">
            Strategy Parameters
          </p>
          {strategy.params.map((p) => {
            if (p.type === "select") {
              return (
                <div key={p.name} className="space-y-1.5">
                  <label className="text-xs text-zinc-500">{p.label}</label>
                  <select value={params[p.name] as string}
                    onChange={(e) => setParams((prev) => ({ ...prev, [p.name]: e.target.value }))}
                    className="w-full bg-[#1a1a1e] border border-[#2a2a30] rounded-lg px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-violet-700">
                    {p.options?.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                </div>
              )
            }
            const val = params[p.name] as number
            return (
              <div key={p.name} className="space-y-1.5">
                <div className="flex justify-between">
                  <label className="text-xs text-zinc-500">{p.label}</label>
                  <span className="text-xs font-mono text-zinc-300 bg-[#1a1a1e] border border-[#2a2a30] rounded px-2 py-0.5">
                    {val}
                  </span>
                </div>
                <input type="range" min={p.min ?? 1} max={p.max ?? 100} step={p.step ?? 1} value={val}
                  onChange={(e) => setParams((prev) => ({ ...prev, [p.name]: Number(e.target.value) }))}
                  className="w-full accent-violet-500" />
              </div>
            )
          })}
        </div>
      )}

      <button onClick={handleRun} disabled={loading}
        className="w-full flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-2.5 rounded-xl transition-colors text-sm">
        {loading && <Loader2 size={14} className="animate-spin" />}
        {loading ? "Running…" : "Run Backtest"}
      </button>
    </div>
  )
}
