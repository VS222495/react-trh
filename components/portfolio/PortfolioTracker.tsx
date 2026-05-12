import type { SimPosition, SimTrade } from "@/lib/sim-portfolio"
import { INITIAL_CASH } from "@/lib/sim-portfolio"

const $fmt = (n: number) =>
  `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

interface Props {
  cash: number
  positions: SimPosition[]
  trades: SimTrade[]
}

export function PortfolioTracker({ cash, positions, trades }: Props) {
  const posValue = positions.reduce((sum, p) => sum + p.currentPrice * p.qty, 0)
  const equity = cash + posValue
  const totalPnl = equity - INITIAL_CASH

  return (
    <div className="space-y-5">
      {/* Account summary */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          { label: "Portfolio",   value: $fmt(equity) },
          { label: "Cash",        value: $fmt(cash) },
          { label: "Positions",   value: $fmt(posValue) },
          { label: "Total P&L",   value: $fmt(totalPnl), color: totalPnl >= 0 ? "text-emerald-400" : "text-red-400" },
        ].map((s) => (
          <div key={s.label} className="bg-[#0e0e10] border border-[#1a1a1e] rounded-lg px-3 py-2">
            <div className="text-[11px] text-zinc-600">{s.label}</div>
            <div className={`text-sm font-mono font-semibold mt-0.5 ${"color" in s ? s.color : "text-zinc-200"}`}>
              {s.value}
            </div>
          </div>
        ))}
      </div>

      {/* Open positions */}
      <div>
        <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-wide mb-2">
          Open Positions
        </h4>
        {positions.length === 0 ? (
          <p className="text-zinc-600 text-sm">No open positions</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="text-left text-zinc-600 border-b border-[#1f1f23]">
                  <th className="pb-2 pr-4">Symbol</th>
                  <th className="pb-2 pr-4">Qty</th>
                  <th className="pb-2 pr-4">Avg Entry</th>
                  <th className="pb-2 pr-4">Current</th>
                  <th className="pb-2 pr-4">P&L</th>
                  <th className="pb-2">P&L %</th>
                </tr>
              </thead>
              <tbody>
                {positions.map((p) => {
                  const pl = (p.currentPrice - p.avgPrice) * p.qty
                  const plPct = (p.currentPrice - p.avgPrice) / p.avgPrice
                  const color = pl >= 0 ? "text-emerald-400" : "text-red-400"
                  return (
                    <tr key={p.symbol} className="border-b border-[#1a1a1e]">
                      <td className="py-2 pr-4 font-medium text-zinc-200">{p.symbol}</td>
                      <td className="py-2 pr-4 text-zinc-400 font-mono">{p.qty}</td>
                      <td className="py-2 pr-4 text-zinc-400 font-mono">{$fmt(p.avgPrice)}</td>
                      <td className="py-2 pr-4 text-zinc-300 font-mono">{$fmt(p.currentPrice)}</td>
                      <td className={`py-2 pr-4 font-mono ${color}`}>
                        {pl >= 0 ? "+" : ""}{$fmt(pl)}
                      </td>
                      <td className={`py-2 font-mono ${color}`}>
                        {pl >= 0 ? "+" : ""}{(plPct * 100).toFixed(2)}%
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Trade history */}
      {trades.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-wide mb-2">
            Trade History
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="text-left text-zinc-600 border-b border-[#1f1f23]">
                  <th className="pb-2 pr-4">Date</th>
                  <th className="pb-2 pr-4">Symbol</th>
                  <th className="pb-2 pr-4">Side</th>
                  <th className="pb-2 pr-4">Qty</th>
                  <th className="pb-2">Price</th>
                </tr>
              </thead>
              <tbody>
                {[...trades].reverse().map((t) => (
                  <tr key={t.id} className="border-b border-[#1a1a1e]">
                    <td className="py-1.5 pr-4 text-zinc-600 font-mono">{t.date}</td>
                    <td className="py-1.5 pr-4 text-zinc-300 font-medium">{t.symbol}</td>
                    <td className={`py-1.5 pr-4 font-medium ${t.side === "buy" ? "text-emerald-400" : "text-red-400"}`}>
                      {t.side.toUpperCase()}
                    </td>
                    <td className="py-1.5 pr-4 text-zinc-400 font-mono">{t.qty}</td>
                    <td className="py-1.5 text-zinc-300 font-mono">{$fmt(t.price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
