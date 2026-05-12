import Link from "next/link"
import { TrendingUp } from "lucide-react"

const NAV = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/strategies", label: "Strategies" },
  { href: "/backtest", label: "Backtest" },
  { href: "/paper-trading", label: "Paper Trading" },
]

export function Navbar() {
  return (
    <nav className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center gap-6">
        <Link href="/" className="flex items-center gap-2 text-cyan-400 font-bold text-lg shrink-0">
          <TrendingUp size={20} />
          TradeLab
        </Link>
        <div className="flex items-center gap-1">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="text-zinc-400 hover:text-zinc-100 text-sm px-3 py-1.5 rounded-lg hover:bg-zinc-800 transition-colors"
            >
              {n.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  )
}
