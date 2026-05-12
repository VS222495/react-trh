"use client"

import { LineChart, Line, ResponsiveContainer, Tooltip } from "recharts"

interface Props {
  data: number[]
  color?: string
  height?: number
}

export function MiniChart({ data, color = "#6366f1", height = 48 }: Props) {
  const points = data.map((v, i) => ({ i, v }))
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={points} margin={{ top: 2, right: 2, bottom: 2, left: 2 }}>
        <Tooltip
          content={({ active, payload }) => {
            if (!active || !payload?.length) return null
            return (
              <div className="bg-[#111113] border border-[#1f1f23] rounded px-2 py-1 text-xs text-zinc-300 font-mono">
                ${Number(payload[0].value).toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </div>
            )
          }}
        />
        <Line
          type="monotone"
          dataKey="v"
          stroke={color}
          dot={false}
          strokeWidth={1.5}
          activeDot={{ r: 3, fill: color }}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
