"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import {
  LayoutDashboard,
  BarChart2,
  Layers,
  Activity,
  TrendingUp,
  Menu,
  X,
  Circle,
} from "lucide-react"

const NAV = [
  { href: "/dashboard",     icon: LayoutDashboard, label: "Dashboard" },
  { href: "/strategies",    icon: Layers,           label: "Strategies" },
  { href: "/backtest",      icon: BarChart2,         label: "Backtest" },
  { href: "/paper-trading", icon: Activity,          label: "Paper Trading" },
]

function NavLink({ href, icon: Icon, label, active, onClick }: {
  href: string
  icon: React.ElementType
  label: string
  active: boolean
  onClick?: () => void
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150 group ${
        active
          ? "bg-white/[0.07] text-zinc-100"
          : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04]"
      }`}
    >
      <Icon
        size={16}
        className={active ? "text-zinc-100" : "text-zinc-500 group-hover:text-zinc-300"}
      />
      {label}
      {active && (
        <span className="ml-auto w-1.5 h-1.5 rounded-full bg-violet-500" />
      )}
    </Link>
  )
}

export function Sidebar() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  const nav = (onClick?: () => void) => (
    <nav className="flex flex-col gap-0.5 px-3">
      {NAV.map((item) => (
        <NavLink
          key={item.href}
          {...item}
          active={pathname.startsWith(item.href)}
          onClick={onClick}
        />
      ))}
    </nav>
  )

  return (
    <>
      {/* Mobile top bar */}
      <div className="lg:hidden flex items-center justify-between px-4 h-12 border-b border-[#1f1f23] bg-[#09090b] sticky top-0 z-40">
        <div className="flex items-center gap-2 text-zinc-100 font-semibold text-sm">
          <TrendingUp size={16} className="text-violet-400" />
          TradeLab
        </div>
        <button
          onClick={() => setOpen(true)}
          className="text-zinc-400 hover:text-zinc-200 p-1"
        >
          <Menu size={18} />
        </button>
      </div>

      {/* Mobile drawer overlay */}
      {open && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          onClick={() => setOpen(false)}
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <aside
            className="absolute left-0 top-0 bottom-0 w-56 bg-[#0e0e10] border-r border-[#1f1f23] flex flex-col py-4 gap-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4">
              <div className="flex items-center gap-2 text-zinc-100 font-semibold text-sm">
                <TrendingUp size={16} className="text-violet-400" />
                TradeLab
              </div>
              <button
                onClick={() => setOpen(false)}
                className="text-zinc-500 hover:text-zinc-200 p-0.5"
              >
                <X size={15} />
              </button>
            </div>
            {nav(() => setOpen(false))}
          </aside>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-56 shrink-0 h-screen sticky top-0 border-r border-[#1f1f23] bg-[#0e0e10]">
        {/* Logo */}
        <div className="flex items-center gap-2 px-5 h-14 border-b border-[#1f1f23] shrink-0">
          <TrendingUp size={16} className="text-violet-400" />
          <span className="text-zinc-100 font-semibold text-sm tracking-tight">TradeLab</span>
          <span className="ml-auto text-[10px] text-zinc-600 font-mono bg-zinc-900 border border-zinc-800 rounded px-1.5 py-0.5">
            beta
          </span>
        </div>

        {/* Nav */}
        <div className="flex-1 overflow-y-auto py-4">
          <p className="px-4 mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-zinc-600">
            Platform
          </p>
          {nav()}
        </div>

        {/* Bottom status */}
        <div className="border-t border-[#1f1f23] px-4 py-3 space-y-1.5">
          <StatusRow label="Yahoo Finance" ok />
          <StatusRow label="Alpaca API" ok={false} />
          <StatusRow label="ML Service" ok={false} />
        </div>
      </aside>
    </>
  )
}

function StatusRow({ label, ok }: { label: string; ok: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <Circle
        size={6}
        className={ok ? "fill-emerald-500 text-emerald-500 pulse-dot" : "fill-zinc-600 text-zinc-600"}
      />
      <span className="text-[11px] text-zinc-500">{label}</span>
      <span className={`ml-auto text-[10px] font-medium ${ok ? "text-emerald-500" : "text-zinc-600"}`}>
        {ok ? "live" : "off"}
      </span>
    </div>
  )
}
