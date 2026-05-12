"use client"

import { useState } from "react"
import Link from "next/link"
import { ChevronDown, BarChart2, Activity } from "lucide-react"
import type { Strategy } from "@/lib/types"
import { formatMetric, formatPct } from "@/lib/format"

const DIFF = {
  beginner:     { label: "Beginner",     cls: "bg-emerald-950/60 text-emerald-400 border-emerald-900/60" },
  intermediate: { label: "Intermediate", cls: "bg-amber-950/60  text-amber-400  border-amber-900/60"  },
  advanced:     { label: "Advanced",     cls: "bg-red-950/60    text-red-400    border-red-900/60"    },
}

interface Metrics {
  totalReturn: number
  sharpeRatio: number
  maxDrawdown: number
  winRate: number
}

interface Props {
  strategy: Strategy
  metrics?: Metrics
  showParams?: boolean
}

export function StrategyCard({ strategy, metrics, showParams = false }: Props) {
  const [expanded, setExpanded] = useState(showParams)
  const [params, setParams] = useState<Record<string, number | string>>(
    Object.fromEntries(strategy.params.map((p) => [p.name, p.default]))
  )
  const diff = DIFF[strategy.difficulty]

  const qs = new URLSearchParams({
    strategy: strategy.id,
    ...Object.fromEntries(Object.entries(params).map(([k, v]) => [k, String(v)])),
  })

  return (
    <div className="bg-[#111113] border border-[#1f1f23] rounded-xl overflow-hidden hover:border-[#2e2e34] transition-colors">
      {/* Header */}
      <div className="px-5 pt-5 pb-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-semibold text-zinc-100 leading-snug">{strategy.name}</h3>
          <span className={`shrink-0 text-[10px] font-medium px-2 py-0.5 rounded-full border ${diff.cls}`}>
            {diff.label}
          </span>
        </div>
        <p className="text-xs text-zinc-500 leading-relaxed">{strategy.description}</p>

        {metrics && (
          <div className="grid grid-cols-2 gap-1.5 pt-1">
            <MetricBit label="Return" value={formatPct(metrics.totalReturn, 1)} good={(metrics.totalReturn ?? 0) > 0} />
            <MetricBit label="Sharpe" value={formatMetric(metrics.sharpeRatio)} good={(metrics.sharpeRatio ?? 0) > 1} />
            <MetricBit label="Max DD" value={formatPct(metrics.maxDrawdown, 1)} good={false} invert />
            <MetricBit label="Win %" value={formatPct(metrics.winRate, 1)} good={(metrics.winRate ?? 0) > 0.5} />
          </div>
        )}
      </div>

      {/* Params toggle */}
      {strategy.params.length > 0 && (
        <>
          <button
            onClick={() => setExpanded((e) => !e)}
            className="w-full flex items-center justify-between px-5 py-2.5 border-t border-[#1a1a1e] text-xs text-zinc-500 hover:text-zinc-300 hover:bg-white/[0.02] transition-colors"
          >
            <span>Parameters</span>
            <ChevronDown
              size={14}
              className={`transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
            />
          </button>

          {expanded && (
            <div className="px-5 pb-4 space-y-3 border-t border-[#1a1a1e] pt-3 animate-fade-in">
              {strategy.params.map((p) => {
                if (p.type === "select") {
                  return (
                    <div key={p.name} className="space-y-1.5">
                      <label className="text-xs text-zinc-500">{p.label}</label>
                      <select
                        value={params[p.name] as string}
                        onChange={(e) => setParams((prev) => ({ ...prev, [p.name]: e.target.value }))}
                        className="w-full bg-[#1a1a1e] border border-[#2a2a30] rounded-lg px-3 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-violet-700"
                      >
                        {p.options?.map((o) => <option key={o} value={o}>{o}</option>)}
                      </select>
                    </div>
                  )
                }
                const val = params[p.name] as number
                return (
                  <div key={p.name} className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs text-zinc-500">{p.label}</label>
                      <span className="text-xs font-mono text-zinc-300 bg-[#1a1a1e] border border-[#2a2a30] rounded px-2 py-0.5 min-w-[48px] text-right">
                        {val}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={p.min ?? 1}
                      max={p.max ?? 100}
                      step={p.step ?? 1}
                      value={val}
                      onChange={(e) => setParams((prev) => ({ ...prev, [p.name]: Number(e.target.value) }))}
                      className="w-full accent-violet-500"
                    />
                    <div className="flex justify-between text-[10px] text-zinc-700">
                      <span>{p.min}</span>
                      <span>{p.max}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </>
      )}

      {/* Actions */}
      <div className="grid grid-cols-2 gap-2 px-5 pb-5 pt-3 border-t border-[#1a1a1e]">
        <Link
          href={`/backtest?${qs}`}
          className="flex items-center justify-center gap-1.5 text-xs font-medium py-2 rounded-lg bg-violet-600/15 border border-violet-700/40 text-violet-300 hover:bg-violet-600/25 transition-colors"
        >
          <BarChart2 size={12} />
          Backtest
        </Link>
        <Link
          href="/paper-trading"
          className="flex items-center justify-center gap-1.5 text-xs font-medium py-2 rounded-lg bg-emerald-600/10 border border-emerald-700/30 text-emerald-400 hover:bg-emerald-600/20 transition-colors"
        >
          <Activity size={12} />
          Paper Trade
        </Link>
      </div>
    </div>
  )
}

function MetricBit({ label, value, good, invert }: { label: string; value: string; good: boolean; invert?: boolean }) {
  const color = invert ? (good ? "text-zinc-400" : "text-red-400") : (good ? "text-emerald-400" : "text-red-400")
  return (
    <div className="bg-[#0e0e10] rounded-lg px-2.5 py-1.5">
      <div className="text-[10px] text-zinc-600">{label}</div>
      <div className={`text-xs font-mono font-semibold ${color}`}>{value}</div>
    </div>
  )
}
