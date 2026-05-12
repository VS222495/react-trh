from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import xgboost as xgb
import pandas as pd

from features import compute_features
from model import train, predict, FEATURE_COLS

app = FastAPI(title="TradeLab ML Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["POST"],
    allow_headers=["*"],
)

# Model cache: symbol -> trained XGBClassifier
_models: dict[str, xgb.XGBClassifier] = {}


class PredictRequest(BaseModel):
    symbol: str
    ohlcv: list[dict]


class PredictResponse(BaseModel):
    signal: str        # "buy" | "sell" | "hold"
    confidence: float  # 0–1
    features: dict


@app.post("/predict", response_model=PredictResponse)
async def predict_endpoint(req: PredictRequest) -> PredictResponse:
    if len(req.ohlcv) < 60:
        raise HTTPException(status_code=400, detail="Need at least 60 candles")

    try:
        df = compute_features(req.ohlcv)
    except Exception as e:
        raise HTTPException(status_code=422, detail=f"Feature error: {e}")

    if len(df) < 30:
        return PredictResponse(signal="hold", confidence=0.5, features={})

    # Train or retrain model for this symbol
    if req.symbol not in _models:
        _models[req.symbol] = train(df)

    model = _models[req.symbol]
    last_row = df[FEATURE_COLS].iloc[[-1]]

    signal, confidence, feat = predict(model, last_row)
    return PredictResponse(signal=signal, confidence=confidence, features=feat)


@app.get("/health")
async def health():
    return {"status": "ok"}
