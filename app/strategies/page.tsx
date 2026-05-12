"use client"

import { strategies } from "@/lib/strategies"
import { StrategyCard } from "@/components/strategies/StrategyCard"

const GROUPS = [
  { label: "Beginner",     ids: ["ma-crossover", "rsi-mean-reversion"] },
  { label: "Intermediate", ids: ["momentum-breakout", "pairs-trading"] },
  { label: "Advanced",     ids: ["news-sentiment", "ml-prediction"] },
]

export default function StrategiesPage() {
  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-lg font-semibold text-zinc-100">Strategies</h1>
        <p className="text-xs text-zinc-500 mt-0.5">
          6 strategies — configure parameters, then backtest or paper trade.
        </p>
      </div>

      {GROUPS.map((group) => {
        const group_strategies = strategies.filter((s) => group.ids.includes(s.id))
        return (
          <div key={group.label} className="space-y-3">
            <div className="flex items-center gap-3">
              <h2 className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
                {group.label}
              </h2>
              <div className="flex-1 h-px bg-[#1f1f23]" />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {group_strategies.map((s) => (
                <StrategyCard key={s.id} strategy={s} showParams />
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
