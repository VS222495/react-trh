"use client"

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import type { EquityPoint } from "@/lib/types"

interface DDPoint { date: string; drawdown: number }

function calcDD(curve: EquityPoint[]): DDPoint[] {
  let peak = -Infinity
  return curve.map((p) => {
    if (p.equity > peak) peak = p.equity
    const dd = peak > 0 ? -(peak - p.equity) / peak : 0
    return { date: p.date, drawdown: Math.round(dd * 10000) / 100 }
  })
}

export function DrawdownChart({ equityCurve }: { equityCurve: EquityPoint[] }) {
  const data = calcDD(equityCurve)
  return (
    <ResponsiveContainer width="100%" height={160}>
      <AreaChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1f1f23" />
        <XAxis dataKey="date" tick={{ fill: "#52525b", fontSize: 10 }}
          tickFormatter={(d: string) => d.slice(0, 7)} minTickGap={50} />
        <YAxis tick={{ fill: "#52525b", fontSize: 10 }}
          tickFormatter={(v: number) => `${v.toFixed(0)}%`} width={42} />
        <Tooltip
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          formatter={(v: any) => `${Number(v).toFixed(2)}%`}
          contentStyle={{ backgroundColor: "#111113", border: "1px solid #1f1f23", borderRadius: 8, fontSize: 12 }}
          labelStyle={{ color: "#a1a1aa" }}
        />
        <Area type="monotone" dataKey="drawdown" stroke="#ef4444" fill="#ef444420" dot={false} strokeWidth={1.5} />
      </AreaChart>
    </ResponsiveContainer>
  )
}
