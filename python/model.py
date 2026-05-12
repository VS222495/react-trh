import numpy as np
import xgboost as xgb
from sklearn.model_selection import TimeSeriesSplit
from sklearn.metrics import accuracy_score
import pandas as pd


FEATURE_COLS = [
    "rsi", "macd", "macd_signal",
    "close_vs_sma20", "close_vs_sma50",
    "volatility", "volume_zscore", "day_of_week",
]


def train(df: pd.DataFrame) -> xgb.XGBClassifier:
    X = df[FEATURE_COLS].values
    y = df["target"].values

    model = xgb.XGBClassifier(
        n_estimators=200,
        max_depth=4,
        learning_rate=0.05,
        subsample=0.8,
        colsample_bytree=0.8,
        use_label_encoder=False,
        eval_metric="logloss",
        random_state=42,
    )

    # Rolling walk-forward validation (log only)
    tscv = TimeSeriesSplit(n_splits=5)
    scores = []
    for train_idx, test_idx in tscv.split(X):
        model.fit(X[train_idx], y[train_idx], verbose=False)
        pred = model.predict(X[test_idx])
        scores.append(accuracy_score(y[test_idx], pred))

    print(f"Walk-forward CV accuracy: {np.mean(scores):.3f} ± {np.std(scores):.3f}")

    # Final fit on all data
    model.fit(X, y, verbose=False)
    return model


def predict(model: xgb.XGBClassifier, row: pd.DataFrame) -> tuple[str, float, dict]:
    X = row[FEATURE_COLS].values.reshape(1, -1)
    proba = model.predict_proba(X)[0]
    label = int(np.argmax(proba))
    confidence = float(proba[label])

    signal = "buy" if label == 1 else "sell"
    features = dict(zip(FEATURE_COLS, X[0].tolist()))
    return signal, confidence, features
