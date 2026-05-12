import type { OHLCV, Signal, Strategy } from "@/lib/types"

const ML_ENDPOINT = "http://localhost:8001/predict"

export const mlPrediction: Strategy = {
  id: "ml-prediction",
  name: "ML Price Prediction",
  difficulty: "advanced",
  description:
    "XGBoost model trained on RSI, MACD, SMA, volume, day_of_week, volatility. Requires Python FastAPI on :8001.",
  params: [
    { name: "confidence", label: "Min confidence", type: "number", default: 0.6, min: 0.5, max: 0.95, step: 0.05 },
  ],
  generate(_candles: OHLCV[], _params: Record<string, number | string>): Signal[] {
    // Sync method returns nothing — use generateAsync via API route
    return []
  },
}

export async function fetchMLSignal(
  symbol: string,
  candles: OHLCV[],
  minConfidence = 0.6
): Promise<{ signal: "buy" | "sell" | "hold"; confidence: number; features: Record<string, number> }> {
  const res = await fetch(ML_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ symbol, ohlcv: candles.slice(-60) }),
  })
  if (!res.ok) throw new Error(`ML endpoint error: ${res.status}`)
  const data = await res.json() as {
    signal: "buy" | "sell" | "hold"
    confidence: number
    features: Record<string, number>
  }

  if (data.confidence < minConfidence) return { ...data, signal: "hold" }
  return data
}

// For generating signals over historical data (rolling window validation)
export async function generateMLSignals(
  symbol: string,
  candles: OHLCV[],
  minConfidence: number
): Promise<Signal[]> {
  const signals: Signal[] = []
  const minWindow = 60

  for (let i = minWindow; i < candles.length; i++) {
    try {
      const result = await fetchMLSignal(symbol, candles.slice(0, i + 1), minConfidence)
      if (result.signal !== "hold") {
        signals.push({
          date: candles[i].date,
          action: result.signal,
          strength: result.confidence,
        })
      }
    } catch {
      // ML service unavailable — skip this candle
    }
  }
  return signals
}
