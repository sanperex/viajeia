# Bitácora

## 2026-12-01
**Qué se hizo:** implementación completa de ViajaIA en 5 fases.
1. Datasets: `build_datasets.py` → 100 destinos reales (28 departamentos) y 201 hoteles. Fotos reales de Unsplash.
2. ML: `nlp_engine`, `recommender`, `hotel_ranker`, `train_models.py`, notebook. Modelos en `models/` + `metrics.json`.
3. Backend FastAPI: `main.py`, `schemas/travel.py`, `services/chat_service.py`, `speech_service.py`.
4. Frontend premium: App, Sidebar, RecommendationCard, VoiceControls, ChatMessage, WelcomeScreen, `travelApi.js` sin mocks.
5. Pruebas: `tests/test_ml_and_api.py` (93 pasan). Docs: README, TASKS, registro de cambios en CONSTITUTION/PLAN/SPEC.

**Archivos tocados:** `src/**`, `data/processed/*.csv`, `models/*`, `notebooks/entrenamiento_modelos.ipynb`, `tests/`, `docs/*.md`, `README.md`, `requirements.txt`, `pytest.ini`, `.claude/`.

**Qué falta:**
- Probar dictado por voz con micrófono real en Chrome/Edge (CP-04).
- T09 entrega final (demo y evidencias).
- Opcional: reemplazar datos sintéticos de hoteles por datos reales si aparece una fuente abierta.
