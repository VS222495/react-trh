import type { Strategy } from "@/lib/types"
import { maCrossover } from "./ma-crossover"
import { rsiMeanReversion } from "./rsi-mean-reversion"
import { momentumBreakout } from "./momentum-breakout"
import { pairsTrading } from "./pairs-trading"
import { newsSentiment } from "./sentiment"
import { mlPrediction } from "./ml-prediction"

export const strategies: Strategy[] = [
  maCrossover,
  rsiMeanReversion,
  momentumBreakout,
  pairsTrading,
  newsSentiment,
  mlPrediction,
]
