import type { BacktestMetrics } from "@/lib/types"
import { formatMetric, formatPct } from "@/lib/format"

interface Props {
  metrics: BacktestMetrics
  benchmark?: { totalReturn: number; sharpeRatio: number; maxDrawdown: number }
}

function Cell({
  label, value, bench, good,
}: {
  label: string
  value: string
  bench?: string | null
  good: boolean
}) {
  return (
    <div className="bg-[#111113] border border-[#1f1f23] rounded-xl px-4 py-3 space-y-1">
      <div className="text-[11px] text-zinc-500 uppercase tracking-wide font-medium">{label}</div>
      <div className={`font-mono text-base font-semibold ${good ? "text-emerald-400" : "text-red-400"}`}>
        {value}
      </div>
      {bench && (
        <div className="text-[11px] text-zinc-600 font-mono">SPY: {bench}</div>
      )}
    </div>
  )
}

export function MetricsPanel({ metrics, benchmark }: Props) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
      <Cell label="Total Return" value={formatPct(metrics.totalReturn)} bench={benchmark ? formatPct(benchmark.totalReturn) : null} good={(metrics.totalReturn ?? 0) > 0} />
      <Cell label="Sharpe Ratio" value={formatMetric(metrics.sharpeRatio)} bench={benchmark ? formatMetric(benchmark.sharpeRatio) : null} good={(metrics.sharpeRatio ?? 0) > 1} />
      <Cell label="Max Drawdown" value={formatPct(metrics.maxDrawdown)} bench={benchmark ? formatPct(benchmark.maxDrawdown) : null} good={(metrics.maxDrawdown ?? 1) < 0.15} />
      <Cell label="Win Rate" value={formatPct(metrics.winRate)} bench={null} good={(metrics.winRate ?? 0) > 0.5} />
      <Cell label="Profit Factor" value={formatMetric(metrics.profitFactor)} bench={null} good={(metrics.profitFactor ?? 0) > 1} />
      <Cell label="Total Trades" value={formatMetric(metrics.totalTrades, 0)} bench={null} good={(metrics.totalTrades ?? 0) > 0} />
    </div>
  )
}
