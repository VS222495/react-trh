"use client"

import { ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts"
import type { OHLCV } from "@/lib/types"

interface Props {
  candles: OHLCV[]
  maxBars?: number
}

export function CandlestickChart({ candles, maxBars = 120 }: Props) {
  const data = candles.slice(-maxBars).map((c) => ({
    date: c.date,
    open: c.open,
    close: c.close,
    high: c.high,
    low: c.low,
    // recharts doesn't support true candlestick — use OHLC bar approximation
    range: [Math.min(c.open, c.close), Math.max(c.open, c.close)] as [number, number],
    wick: [c.low, c.high] as [number, number],
    bullish: c.close >= c.open,
  }))

  return (
    <ResponsiveContainer width="100%" height={260}>
      <ComposedChart data={data} margin={{ top: 4, right: 16, bottom: 0, left: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
        <XAxis
          dataKey="date"
          tick={{ fill: "#a1a1aa", fontSize: 10 }}
          tickFormatter={(d: string) => d.slice(5)}
          minTickGap={30}
        />
        <YAxis
          domain={["auto", "auto"]}
          tick={{ fill: "#a1a1aa", fontSize: 11 }}
          width={64}
        />
        <Tooltip
          content={({ active, payload }) => {
            if (!active || !payload?.length) return null
            const d = payload[0].payload as typeof data[0]
            return (
              <div className="bg-zinc-900 border border-zinc-700 rounded-lg p-2 text-xs text-zinc-200">
                <div className="font-medium mb-1">{d.date}</div>
                <div>O: {d.open.toFixed(2)} H: {d.high.toFixed(2)}</div>
                <div>L: {d.low.toFixed(2)} C: {d.close.toFixed(2)}</div>
              </div>
            )
          }}
        />
        <Line dataKey="wick" stroke="transparent" dot={false} />
        <Bar dataKey="range" minPointSize={1}>
          {data.map((d, i) => (
            <Cell key={i} fill={d.bullish ? "#22c55e" : "#ef4444"} />
          ))}
        </Bar>
      </ComposedChart>
    </ResponsiveContainer>
  )
}
