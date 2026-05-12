import { NextRequest } from "next/server"
import { runBacktest } from "@/lib/backtesting/engine"
import type { BacktestConfig } from "@/lib/types"

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as BacktestConfig
    const result = await runBacktest(body)
    return Response.json(result)
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error"
    return Response.json({ error: message }, { status: 500 })
  }
}
