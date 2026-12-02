# ViajaIA — resumen vivo

**Qué es:** asistente de turismo 100% Colombia (COP). Chat por texto y voz que recomienda destinos y hoteles con ML real.

**Cómo se corre (desde la raíz):**
- Backend: `.venv\Scripts\python -m uvicorn src.backend.main:app --reload --port 8000`
- Frontend: `npm --prefix src/frontend run dev` (http://localhost:5173)
- Pruebas: `.venv\Scripts\python -m pytest -q`
- Rehacer datos/modelos: `python -m src.ml_core.build_datasets` y `python -m src.ml_core.train_models`

**Piezas:**
- `src/ml_core/nlp_engine.py` intención (TF-IDF + LogReg) + NER (gazetteer + regex) + aclaraciones.
- `src/ml_core/recommender.py` TF-IDF + coseno + K-Means (k por silhouette) + filtro RN-01.
- `src/ml_core/hotel_ranker.py` sentimiento (modelo 70% + léxico 30%) + pesos 30/30/25/15.
- `src/backend/services/chat_service.py` orquesta por intención A/B/C.
- `src/frontend/src/App.jsx` chat, historial en LocalStorage, voz y manos libres.

**Estado (2026-12-02):** funcional. 99 pruebas pasan. Saludos y destinos fuera de Colombia se responden aparte. Falta probar el dictado con micrófono real (T05) y la entrega final (T09).

Docs rectores: `docs/`. Bitácora: `.claude/registro/BITACORA.md`. Decisiones: `.claude/decisiones/`.
