"use client"

import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from "recharts"
import type { EquityPoint } from "@/lib/types"

interface Props {
  strategy: EquityPoint[]
  benchmark: EquityPoint[]
  strategyName?: string
}

interface MergedPoint { date: string; strategy: number; benchmark: number }

export function EquityCurve({ strategy, benchmark, strategyName = "Strategy" }: Props) {
  const benchMap = new Map(benchmark.map((p) => [p.date, p.equity]))
  const data: MergedPoint[] = strategy.map((p) => ({
    date: p.date,
    strategy: Math.round(p.equity * 100) / 100,
    benchmark: Math.round((benchMap.get(p.date) ?? p.equity) * 100) / 100,
  }))

  const fmt = (v: number) =>
    v >= 1000 ? `$${(v / 1000).toFixed(1)}k` : `$${v.toFixed(0)}`

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1f1f23" />
        <XAxis dataKey="date" tick={{ fill: "#52525b", fontSize: 10 }}
          tickFormatter={(d: string) => d.slice(0, 7)} minTickGap={50} />
        <YAxis tick={{ fill: "#52525b", fontSize: 10 }} tickFormatter={fmt} width={58} />
        <Tooltip
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          formatter={(v: any) => fmt(Number(v))}
          contentStyle={{ backgroundColor: "#111113", border: "1px solid #1f1f23", borderRadius: 8, fontSize: 12 }}
          labelStyle={{ color: "#a1a1aa" }}
        />
        <Legend wrapperStyle={{ color: "#71717a", fontSize: 12 }} />
        <Line type="monotone" dataKey="strategy" name={strategyName}
          stroke="#6366f1" dot={false} strokeWidth={2} activeDot={{ r: 3 }} />
        <Line type="monotone" dataKey="benchmark" name="S&P 500"
          stroke="#f59e0b" dot={false} strokeWidth={1.5} strokeDasharray="4 2" activeDot={{ r: 3 }} />
      </LineChart>
    </ResponsiveContainer>
  )
}
