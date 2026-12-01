"""Entrenamiento y serialización de todos los modelos de ViajaIA.

Genera en ``models/``:

* ``intent_classifier.joblib``  — TF-IDF + Regresión Logística (intenciones A/B/C).
* ``recommender.joblib``        — TF-IDF de destinos + K-Means + parámetros de costo.
* ``sentiment_model.joblib``    — TF-IDF + Regresión Logística de sentimiento.
* ``hotel_ranker.joblib``       — sentimiento precalculado por hotel + índice de relevancia.
* ``metrics.json``              — métricas de evaluación de cada modelo.

Uso:
    python -m src.ml_core.train_models
"""

from __future__ import annotations

import json
import os
from datetime import datetime, timezone

import joblib
import numpy as np
import pandas as pd
from sklearn.metrics import accuracy_score, classification_report, f1_score
from sklearn.model_selection import StratifiedKFold, cross_val_score, train_test_split

os.environ.setdefault("LOKY_MAX_CPU_COUNT", "4")  # evita aviso de loky en Windows

from src.ml_core.hotel_ranker import (SENTIMENT_TEST_SET, HotelRanker, build_sentiment_corpus,
                                      train_sentiment_model)
from src.ml_core.nlp_engine import HANDWRITTEN_TEST_SET, build_intent_corpus, train_intent_classifier
from src.ml_core.recommender import HybridRecommender
from src.ml_core.text_utils import DATA_DIR, MODELS_DIR


def train_intents(destinos: pd.DataFrame) -> tuple[object, dict]:
    """Entrena el clasificador de intenciones y lo evalúa (hold-out, CV y set manual)."""
    texts, labels = build_intent_corpus(destinos)
    x_train, x_test, y_train, y_test = train_test_split(texts, labels, test_size=0.2, stratify=labels, random_state=42)
    model = train_intent_classifier(x_train, y_train)
    y_pred = model.predict(x_test)
    hand_x, hand_y = zip(*HANDWRITTEN_TEST_SET)
    hand_pred = model.predict(list(hand_x))
    # cross_val_score clona el pipeline (sin pesos) y lo reentrena en cada fold.
    cv = cross_val_score(model, texts, labels, cv=StratifiedKFold(5, shuffle=True, random_state=42),
                         scoring="f1_macro")
    metrics = {
        "corpus_size": len(texts),
        "holdout_accuracy": round(accuracy_score(y_test, y_pred), 4),
        "holdout_f1_macro": round(f1_score(y_test, y_pred, average="macro"), 4),
        "cv5_f1_macro_mean": round(float(np.mean(cv)), 4),
        "handwritten_accuracy": round(accuracy_score(hand_y, hand_pred), 4),
        "handwritten_errors": [{"texto": t, "esperado": e, "predicho": p}
                               for t, e, p in zip(hand_x, hand_y, hand_pred) if e != p],
        "report": classification_report(y_test, y_pred, output_dict=True),
    }
    # Modelo final entrenado con todo el corpus.
    return train_intent_classifier(texts, labels), metrics


def train_sentiment() -> tuple[object, dict]:
    """Entrena el modelo de sentimiento y lo evalúa en hold-out y frases escritas a mano."""
    texts, labels = build_sentiment_corpus()
    x_train, x_test, y_train, y_test = train_test_split(texts, labels, test_size=0.2, stratify=labels, random_state=42)
    model = train_sentiment_model(x_train, y_train)
    hand_x, hand_y = zip(*SENTIMENT_TEST_SET)
    metrics = {
        "corpus_size": len(texts),
        "holdout_accuracy": round(accuracy_score(y_test, model.predict(x_test)), 4),
        "handwritten_accuracy": round(accuracy_score(hand_y, model.predict(list(hand_x))), 4),
    }
    return train_sentiment_model(texts, labels), metrics


def main() -> None:
    """Entrena todos los modelos, los guarda con joblib y escribe ``metrics.json``."""
    MODELS_DIR.mkdir(parents=True, exist_ok=True)
    destinos = pd.read_csv(DATA_DIR / "destinos_colombia.csv")
    hoteles = pd.read_csv(DATA_DIR / "hoteles_colombia.csv")

    intent_model, intent_metrics = train_intents(destinos)
    joblib.dump(intent_model, MODELS_DIR / "intent_classifier.joblib")

    recommender, rec_metrics = HybridRecommender.fit(destinos)
    recommender.save(MODELS_DIR / "recommender.joblib")

    sentiment_model, sent_metrics = train_sentiment()
    joblib.dump(sentiment_model, MODELS_DIR / "sentiment_model.joblib")

    ranker, ranker_metrics = HotelRanker.fit(hoteles, sentiment_model)
    ranker.save(MODELS_DIR / "hotel_ranker.joblib")

    metrics = {"entrenado_en": datetime.now(timezone.utc).isoformat(timespec="seconds"),
               "intenciones": intent_metrics, "recomendador": rec_metrics,
               "sentimiento": sent_metrics, "ranking_hoteles": ranker_metrics}
    (MODELS_DIR / "metrics.json").write_text(json.dumps(metrics, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"Intenciones  -> hold-out acc {intent_metrics['holdout_accuracy']}, CV5 F1 {intent_metrics['cv5_f1_macro_mean']}, "
          f"set manual acc {intent_metrics['handwritten_accuracy']}")
    for err in intent_metrics["handwritten_errors"]:
        print(f"   error: {err}")
    print(f"Recomendador -> silhouette {rec_metrics['silhouette']}, clusters {rec_metrics['clusters']}")
    print(f"Sentimiento  -> hold-out acc {sent_metrics['holdout_accuracy']}, set manual acc {sent_metrics['handwritten_accuracy']}")
    print(f"Hoteles      -> {ranker_metrics}")


if __name__ == "__main__":
    main()
