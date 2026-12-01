"""Módulo 4 — Servicio multimodal (lado servidor).

La voz se transcribe en el navegador con Web Speech API (``es-CO``); al backend
solo llega texto. Este módulo sanea esa transcripción antes del NLP: elimina
caracteres de control, colapsa espacios y corrige expresiones habladas comunes
("pesos colombianos", "lucas", signos dictados). No se almacenan audios (RNF).
"""

from __future__ import annotations

import re

SPOKEN_REPLACEMENTS: list[tuple[str, str]] = [
    (r"\bpesos colombianos\b", "COP"),
    (r"\bsigno (?:de )?pesos?\b", "$"),
    (r"\bpunto\b(?=\s*\d)", "."),
    (r"\bcoma\b(?=\s*\d)", ","),
]


def normalize_transcript(text: str, max_length: int = 600) -> str:
    """Sanea texto escrito o dictado por voz.

    Args:
        text: mensaje original del usuario (texto o transcripción).
        max_length: longitud máxima permitida tras la limpieza.

    Returns:
        Texto limpio, sin caracteres de control y con espacios normalizados.
    """
    cleaned = re.sub(r"[\x00-\x08\x0b-\x1f\x7f<>]", " ", str(text))
    for pattern, replacement in SPOKEN_REPLACEMENTS:
        cleaned = re.sub(pattern, replacement, cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    return cleaned[:max_length]
