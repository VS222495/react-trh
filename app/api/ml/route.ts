import { NextRequest } from "next/server"

const ML_BASE = process.env.ML_ENDPOINT ?? "http://localhost:8001"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const res = await fetch(`${ML_BASE}/predict`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
    if (!res.ok) {
      const text = await res.text()
      return Response.json({ error: `ML service error: ${text}` }, { status: res.status })
    }
    const data = await res.json()
    return Response.json(data)
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error"
    return Response.json({ error: message }, { status: 500 })
  }
}
