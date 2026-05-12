import type { ReactNode } from "react"

interface Props {
  label: string
  value: string
  sub?: string
  trend?: "up" | "down" | "neutral"
  icon?: ReactNode
  loading?: boolean
}

export function StatCard({ label, value, sub, trend, icon, loading }: Props) {
  const trendColor =
    trend === "up" ? "text-emerald-400" : trend === "down" ? "text-red-400" : "text-zinc-500"

  return (
    <div className="bg-[#111113] border border-[#1f1f23] rounded-xl px-5 py-4 flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="text-xs text-zinc-500 font-medium">{label}</span>
        {icon && <span className="text-zinc-600">{icon}</span>}
      </div>
      {loading ? (
        <>
          <div className="skeleton h-6 w-28" />
          <div className="skeleton h-3.5 w-16" />
        </>
      ) : (
        <>
          <div className="text-xl font-semibold text-zinc-100 font-mono tracking-tight leading-none">
            {value}
          </div>
          {sub && (
            <div className={`text-xs font-medium ${trendColor}`}>{sub}</div>
          )}
        </>
      )}
    </div>
  )
}
