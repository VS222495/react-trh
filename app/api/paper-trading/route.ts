import { NextRequest } from "next/server"
import { getAccount, getPositions, placeOrder, getOrders, isMarketOpen } from "@/lib/data/alpaca"

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const action = searchParams.get("action") ?? "account"

  try {
    if (action === "account") {
      const account = await getAccount()
      return Response.json({ account, marketOpen: isMarketOpen() })
    }
    if (action === "positions") {
      const positions = await getPositions()
      return Response.json({ positions })
    }
    if (action === "orders") {
      const orders = await getOrders()
      return Response.json({ orders })
    }
    return Response.json({ error: "Unknown action" }, { status: 400 })
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error"
    return Response.json({ error: message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const { symbol, qty, side, type } = (await req.json()) as {
      symbol: string
      qty: number
      side: "buy" | "sell"
      type?: "market" | "limit"
    }
    const order = await placeOrder(symbol, qty, side, type)
    return Response.json({ order })
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error"
    return Response.json({ error: message }, { status: 500 })
  }
}
