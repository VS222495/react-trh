import type { Trade } from "@/lib/types"

export function TradeLog({ trades }: { trades: Trade[] }) {
  if (trades.length === 0)
    return <p className="text-zinc-600 text-sm py-2">No completed trades</p>

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs">
        <thead>
          <tr className="text-left text-zinc-600 border-b border-[#1f1f23]">
            <th className="pb-2 pr-3">Entry</th>
            <th className="pb-2 pr-3">Exit</th>
            <th className="pb-2 pr-3">Shares</th>
            <th className="pb-2 pr-3">Entry $</th>
            <th className="pb-2 pr-3">Exit $</th>
            <th className="pb-2 pr-3">P&L</th>
            <th className="pb-2">P&L %</th>
          </tr>
        </thead>
        <tbody>
          {trades.map((t, i) => {
            const color = t.pnl >= 0 ? "text-emerald-400" : "text-red-400"
            return (
              <tr key={i} className="border-b border-[#1a1a1e] hover:bg-white/[0.01] transition-colors">
                <td className="py-1.5 pr-3 text-zinc-500 font-mono">{t.entryDate}</td>
                <td className="py-1.5 pr-3 text-zinc-500 font-mono">{t.exitDate}</td>
                <td className="py-1.5 pr-3 text-zinc-400">{t.shares}</td>
                <td className="py-1.5 pr-3 text-zinc-300 font-mono">${t.entryPrice.toFixed(2)}</td>
                <td className="py-1.5 pr-3 text-zinc-300 font-mono">${t.exitPrice.toFixed(2)}</td>
                <td className={`py-1.5 pr-3 font-mono ${color}`}>
                  {t.pnl >= 0 ? "+" : ""}${t.pnl.toFixed(2)}
                </td>
                <td className={`py-1.5 font-mono ${color}`}>
                  {t.pnl >= 0 ? "+" : ""}{(t.pnlPct * 100).toFixed(2)}%
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
