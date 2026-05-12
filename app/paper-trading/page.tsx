"use client"

import { useState, useEffect } from "react"
import { AlertTriangle, Clock, CheckCircle, Loader2, RefreshCw } from "lucide-react"
import { PortfolioTracker } from "@/components/portfolio/PortfolioTracker"
import { isMarketOpen } from "@/lib/market-hours"
import { INITIAL_CASH } from "@/lib/sim-portfolio"
import type { SimPosition, SimTrade } from "@/lib/sim-portfolio"
import type { OHLCV } from "@/lib/types"

async function fetchCurrentPrice(symbol: string): Promise<number> {
  const end = new Date().toISOString().slice(0, 10)
  const start = new Date(Date.now() - 7 * 86_400_000).toISOString().slice(0, 10)
  const res = await fetch(`/api/market-data?symbol=${symbol}&start=${start}&end=${end}`)
  const data = await res.json() as { candles?: OHLCV[]; error?: string }
  if (data.error) throw new Error(data.error)
  const candles = data.candles ?? []
  if (candles.length === 0) throw new Error(`No price data for ${symbol}`)
  return candles[candles.length - 1].close
}

export default function PaperTradingPage() {
  const [symbol, setSymbol] = useState("AAPL")
  const [qty, setQty] = useState(1)
  const [side, setSide] = useState<"buy" | "sell">("buy")
  const [status, setStatus] = useState<{ type: "success" | "error"; msg: string } | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [marketOpen, setMarketOpen] = useState(false)

  // Simulated portfolio state — resets on page refresh (by design)
  const [cash, setCash] = useState(INITIAL_CASH)
  const [positions, setPositions] = useState<SimPosition[]>([])
  const [trades, setTrades] = useState<SimTrade[]>([])

  useEffect(() => {
    setMarketOpen(isMarketOpen())
    const t = setInterval(() => setMarketOpen(isMarketOpen()), 60_000)
    return () => clearInterval(t)
  }, [])

  async function submitOrder() {
    setSubmitting(true)
    setStatus(null)
    try {
      const price = await fetchCurrentPrice(symbol)
      const today = new Date().toISOString().slice(0, 10)

      if (side === "buy") {
        const cost = qty * price
        if (cost > cash) throw new Error(`Insufficient funds — need $${cost.toFixed(2)}, have $${cash.toFixed(2)}`)
        setCash((c) => c - cost)
        setPositions((prev) => {
          const existing = prev.find((p) => p.symbol === symbol)
          if (existing) {
            const newQty = existing.qty + qty
            const newAvg = (existing.avgPrice * existing.qty + price * qty) / newQty
            return prev.map((p) =>
              p.symbol === symbol ? { ...p, qty: newQty, avgPrice: newAvg, currentPrice: price } : p
            )
          }
          return [...prev, { symbol, qty, avgPrice: price, currentPrice: price, entryDate: today }]
        })
        setStatus({ type: "success", msg: `BUY ${qty} ${symbol} @ $${price.toFixed(2)}` })
      } else {
        const pos = positions.find((p) => p.symbol === symbol)
        if (!pos) throw new Error(`No position in ${symbol}`)
        if (pos.qty < qty) throw new Error(`Only ${pos.qty} shares of ${symbol} held`)
        const proceeds = qty * price
        setCash((c) => c + proceeds)
        setPositions((prev) => {
          const newQty = pos.qty - qty
          if (newQty === 0) return prev.filter((p) => p.symbol !== symbol)
          return prev.map((p) => (p.symbol === symbol ? { ...p, qty: newQty, currentPrice: price } : p))
        })
        setStatus({ type: "success", msg: `SELL ${qty} ${symbol} @ $${price.toFixed(2)}` })
      }

      setTrades((prev) => [
        ...prev,
        { id: crypto.randomUUID(), symbol, side, qty, price, date: today },
      ])
    } catch (err) {
      setStatus({ type: "error", msg: err instanceof Error ? err.message : "Order failed" })
    } finally {
      setSubmitting(false)
    }
  }

  async function refreshPrices() {
    if (positions.length === 0) return
    setRefreshing(true)
    try {
      const updates = await Promise.allSettled(
        positions.map(async (p) => ({ symbol: p.symbol, price: await fetchCurrentPrice(p.symbol) }))
      )
      setPositions((prev) =>
        prev.map((p) => {
          const update = updates.find(
            (u) => u.status === "fulfilled" && u.value.symbol === p.symbol
          )
          if (update?.status === "fulfilled") return { ...p, currentPrice: update.value.price }
          return p
        })
      )
    } finally {
      setRefreshing(false)
    }
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-lg font-semibold text-zinc-100">Paper Trading</h1>
        <p className="text-xs text-zinc-500 mt-0.5">
          Simulated portfolio — prices from Yahoo Finance, state resets on refresh.
        </p>
      </div>

      {/* Market status banner */}
      {!marketOpen ? (
        <div className="flex items-start gap-3 bg-amber-950/30 border border-amber-900/40 rounded-xl px-4 py-3">
          <Clock size={15} className="text-amber-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-amber-300 text-sm font-medium">Market Closed — Simulated Mode</p>
            <p className="text-amber-600 text-xs mt-0.5">
              US markets open Mon–Fri 9:30–16:00 ET. Using last available closing prices.
            </p>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-2 bg-emerald-950/30 border border-emerald-900/40 rounded-xl px-4 py-2.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 pulse-dot" />
          <p className="text-emerald-300 text-sm">Market Open</p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[300px_1fr]">
        {/* Order form */}
        <div className="bg-[#111113] border border-[#1f1f23] rounded-xl p-5 space-y-4 lg:sticky lg:top-6 lg:self-start">
          <h3 className="text-sm font-semibold text-zinc-200">Place Order</h3>

          <div className="space-y-1.5">
            <label className="text-xs text-zinc-500">Symbol</label>
            <input
              type="text"
              value={symbol}
              onChange={(e) => setSymbol(e.target.value.toUpperCase())}
              placeholder="AAPL"
              className="w-full bg-[#1a1a1e] border border-[#2a2a30] rounded-lg px-3 py-2 text-sm text-zinc-100 font-mono focus:outline-none focus:border-violet-700 transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-zinc-500">Quantity</label>
            <input
              type="number"
              value={qty}
              min={1}
              onChange={(e) => setQty(Math.max(1, Number(e.target.value)))}
              className="w-full bg-[#1a1a1e] border border-[#2a2a30] rounded-lg px-3 py-2 text-sm text-zinc-100 font-mono focus:outline-none focus:border-violet-700 transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-zinc-500">Side</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setSide("buy")}
                className={`py-2 rounded-lg text-sm font-semibold transition-colors ${
                  side === "buy"
                    ? "bg-emerald-600/25 border border-emerald-600/50 text-emerald-300"
                    : "bg-[#1a1a1e] border border-[#2a2a30] text-zinc-500 hover:text-zinc-300"
                }`}
              >
                Buy
              </button>
              <button
                onClick={() => setSide("sell")}
                className={`py-2 rounded-lg text-sm font-semibold transition-colors ${
                  side === "sell"
                    ? "bg-red-600/25 border border-red-600/50 text-red-300"
                    : "bg-[#1a1a1e] border border-[#2a2a30] text-zinc-500 hover:text-zinc-300"
                }`}
              >
                Sell
              </button>
            </div>
          </div>

          <button
            onClick={submitOrder}
            disabled={submitting}
            className="w-full flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-2.5 rounded-xl transition-colors text-sm"
          >
            {submitting && <Loader2 size={14} className="animate-spin" />}
            {submitting ? "Fetching price…" : "Place Market Order"}
          </button>

          {status && (
            <div
              className={`flex items-start gap-2 text-xs rounded-lg p-3 ${
                status.type === "success"
                  ? "bg-emerald-950/40 border border-emerald-900/40 text-emerald-300"
                  : "bg-red-950/40 border border-red-900/40 text-red-300"
              }`}
            >
              {status.type === "success" ? (
                <CheckCircle size={12} className="mt-0.5 shrink-0" />
              ) : (
                <AlertTriangle size={12} className="mt-0.5 shrink-0" />
              )}
              {status.msg}
            </div>
          )}

          <div className="pt-1 border-t border-[#1f1f23] text-[11px] text-zinc-600 space-y-0.5">
            <div className="flex justify-between">
              <span>Starting cash</span>
              <span className="font-mono">${INITIAL_CASH.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span>Available cash</span>
              <span className="font-mono text-zinc-400">
                ${cash.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>
        </div>

        {/* Portfolio */}
        <div className="bg-[#111113] border border-[#1f1f23] rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-zinc-200">Portfolio</h3>
            {positions.length > 0 && (
              <button
                onClick={refreshPrices}
                disabled={refreshing}
                className="flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
              >
                <RefreshCw size={12} className={refreshing ? "animate-spin" : ""} />
                Refresh prices
              </button>
            )}
          </div>
          <PortfolioTracker cash={cash} positions={positions} trades={trades} />
        </div>
      </div>
    </div>
  )
}
