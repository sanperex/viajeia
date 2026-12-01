"""Utilidades de texto compartidas por los módulos de ML (normalización y stopwords)."""

from __future__ import annotations

import re
import unicodedata
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parents[2]
DATA_DIR = ROOT_DIR / "data" / "processed"
MODELS_DIR = ROOT_DIR / "models"

# Lista corta de stopwords en español (scikit-learn solo trae la de inglés).
SPANISH_STOPWORDS: list[str] = sorted({
    "a", "al", "algo", "algun", "alguna", "algunos", "ante", "asi", "aun", "bien", "cada", "como", "con",
    "cual", "cuales", "cuando", "de", "del", "desde", "donde", "dos", "el", "ella", "ellas", "ellos", "en",
    "entre", "era", "es", "esa", "ese", "eso", "esta", "estas", "este", "esto", "estos", "fue", "ha", "hay",
    "la", "las", "le", "les", "lo", "los", "mas", "me", "mi", "mis", "mucho", "muy", "nos", "o", "otra",
    "otro", "para", "pero", "por", "porque", "que", "se", "sea", "ser", "si", "sin", "sobre", "su", "sus",
    "tambien", "te", "tengo", "ti", "todo", "todos", "tu", "tus", "un", "una", "uno", "unos", "y", "ya", "yo",
})


def strip_accents(text: str) -> str:
    """Elimina tildes y diacríticos conservando la ñ como 'n'."""
    normalized = unicodedata.normalize("NFKD", text)
    return "".join(ch for ch in normalized if not unicodedata.combining(ch))


def normalize_text(text: str) -> str:
    """Normaliza texto para NLP: minúsculas, sin tildes y espacios colapsados."""
    text = strip_accents(str(text).lower())
    text = re.sub(r"[¿¡!?;:\"“”()\[\]{}]", " ", text)
    return re.sub(r"\s+", " ", text).strip()


def split_pipe(value: str) -> list[str]:
    """Convierte un campo 'a|b|c' del CSV en lista limpia."""
    return [item.strip() for item in str(value).split("|") if item.strip()]
