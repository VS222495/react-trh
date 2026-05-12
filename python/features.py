import numpy as np
import pandas as pd


def compute_features(ohlcv: list[dict]) -> pd.DataFrame:
    df = pd.DataFrame(ohlcv)
    df["date"] = pd.to_datetime(df["date"])
    df = df.sort_values("date").reset_index(drop=True)

    close = df["close"]
    volume = df["volume"]

    # RSI-14
    delta = close.diff()
    gain = delta.clip(lower=0).rolling(14).mean()
    loss = (-delta.clip(upper=0)).rolling(14).mean()
    rs = gain / loss.replace(0, np.nan)
    df["rsi"] = 100 - 100 / (1 + rs)

    # MACD (12, 26, 9)
    ema12 = close.ewm(span=12, adjust=False).mean()
    ema26 = close.ewm(span=26, adjust=False).mean()
    df["macd"] = ema12 - ema26
    df["macd_signal"] = df["macd"].ewm(span=9, adjust=False).mean()

    # SMAs
    df["sma_20"] = close.rolling(20).mean()
    df["sma_50"] = close.rolling(50).mean()

    # Price relative to SMAs
    df["close_vs_sma20"] = close / df["sma_20"] - 1
    df["close_vs_sma50"] = close / df["sma_50"] - 1

    # Volatility (20-day std of log returns)
    log_ret = np.log(close / close.shift(1))
    df["volatility"] = log_ret.rolling(20).std()

    # Volume z-score
    vol_mean = volume.rolling(20).mean()
    vol_std = volume.rolling(20).std()
    df["volume_zscore"] = (volume - vol_mean) / vol_std.replace(0, np.nan)

    # Day of week
    df["day_of_week"] = df["date"].dt.dayofweek

    # Target: next-day return > 0
    df["target"] = (close.shift(-1) > close).astype(int)

    feature_cols = [
        "rsi", "macd", "macd_signal",
        "close_vs_sma20", "close_vs_sma50",
        "volatility", "volume_zscore", "day_of_week",
    ]
    return df[feature_cols + ["target"]].dropna()
