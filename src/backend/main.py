"""API REST de ViajaIA (FastAPI).

Ejecutar desde la raíz del repositorio:
    uvicorn src.backend.main:app --reload --port 8000

Endpoints:
    GET  /api/health    Estado de modelos y datasets cargados.
    POST /api/chat      Turno conversacional: NLP -> recomendador / ranker -> tarjetas.
    GET  /api/destinos  Catálogo rápido de destinos colombianos con filtros.
"""

from __future__ import annotations

import logging
import os
from contextlib import asynccontextmanager

os.environ.setdefault("LOKY_MAX_CPU_COUNT", "4")

from fastapi import FastAPI, HTTPException, Query, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from src.backend.schemas.travel import (ChatRequest, ChatResponse, DestinoSummary, HealthResponse)
from src.backend.services.chat_service import ChatService
from src.ml_core.hotel_ranker import HotelRanker
from src.ml_core.nlp_engine import NLPEngine
from src.ml_core.recommender import HybridRecommender
from src.ml_core.text_utils import normalize_text, split_pipe

logger = logging.getLogger("viajaia")
logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s: %(message)s")

ALLOWED_ORIGINS = ["http://localhost:5173", "http://127.0.0.1:5173"]


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Carga una sola vez los modelos ``.joblib`` y datasets al iniciar (sin reentrenar)."""
    app.state.service = None
    app.state.load_error = None
    app.state.models_status = {"intent_classifier": False, "recommender": False, "hotel_ranker": False}
    try:
        nlp = NLPEngine.load()
        app.state.models_status["intent_classifier"] = True
        recommender = HybridRecommender.load()
        app.state.models_status["recommender"] = True
        ranker = HotelRanker.load()
        app.state.models_status["hotel_ranker"] = True
        app.state.service = ChatService(nlp, recommender, ranker)
        logger.info("Modelos cargados: %d destinos, %d hoteles", len(recommender.destinos), len(ranker.hoteles))
    except FileNotFoundError as exc:
        app.state.load_error = f"Faltan artefactos: {exc.filename}. Ejecuta 'python -m src.ml_core.train_models'."
        logger.error(app.state.load_error)
    yield


app = FastAPI(title="ViajaIA API", version="1.0.0", lifespan=lifespan,
              description="Asistente inteligente de turismo multimodal 100% Colombia (COP).")
# 5173 es el puerto oficial de Vite; el regex acepta otros puertos locales si 5173 está ocupado.
app.add_middleware(CORSMiddleware, allow_origins=ALLOWED_ORIGINS, allow_credentials=False,
                   allow_origin_regex=r"http://(localhost|127\.0\.0\.1):\d+",
                   allow_methods=["GET", "POST"], allow_headers=["Content-Type"])


# ------------------------------- Errores -------------------------------
@app.exception_handler(RequestValidationError)
async def validation_error_handler(_: Request, exc: RequestValidationError) -> JSONResponse:
    """Errores de validación Pydantic con mensaje claro en español."""
    messages = [str(err.get("msg", "")).replace("Value error, ", "") for err in exc.errors()]
    return JSONResponse(status_code=422, content={"detail": messages[0] if messages else "Datos inválidos.",
                                                  "errors": messages})


@app.exception_handler(HTTPException)
async def http_error_handler(_: Request, exc: HTTPException) -> JSONResponse:
    """Respuestas HTTP controladas."""
    return JSONResponse(status_code=exc.status_code, content={"detail": exc.detail})


@app.exception_handler(Exception)
async def unhandled_error_handler(_: Request, exc: Exception) -> JSONResponse:
    """Captura cualquier fallo interno sin exponer trazas al cliente."""
    logger.exception("Error interno no controlado: %s", exc)
    return JSONResponse(status_code=500, content={"detail": "Tuvimos un problema procesando tu solicitud. "
                                                            "Intenta de nuevo en unos segundos."})


def get_service(request: Request) -> ChatService:
    """Devuelve el servicio cargado o lanza 503 si los modelos no están disponibles."""
    service = request.app.state.service
    if service is None:
        raise HTTPException(status_code=503, detail=request.app.state.load_error or "Modelos no disponibles.")
    return service


# ------------------------------- Endpoints -------------------------------
@app.get("/api/health", response_model=HealthResponse)
async def health(request: Request) -> HealthResponse:
    """Estado del servicio: modelos cargados y tamaño de los datasets."""
    service = request.app.state.service
    datasets = {"destinos": len(service.destinos), "hoteles": len(service.ranker.hoteles)} if service else {}
    return HealthResponse(status="ok" if service else "degradado", models=request.app.state.models_status,
                          datasets=datasets, detail=request.app.state.load_error)


@app.post("/api/chat", response_model=ChatResponse)
def chat(payload: ChatRequest, request: Request) -> ChatResponse:
    """Procesa un turno del chat.

    Recibe el mensaje (texto o voz transcrita) y el contexto acumulado de la
    sesión; ejecuta clasificación de intención + NER y, según la intención,
    el recomendador híbrido o el ranker de hoteles. Devuelve la respuesta,
    las tarjetas (todas dentro del presupuesto, RN-01) y el contexto actualizado.
    """
    service = get_service(request)
    result = service.handle(payload.message, payload.context.model_dump())
    return ChatResponse(**result)


@app.get("/api/destinos", response_model=list[DestinoSummary])
def list_destinos(request: Request,
                  region: str | None = Query(None, max_length=40),
                  departamento: str | None = Query(None, max_length=60),
                  max_costo_diario: int | None = Query(None, ge=50_000, le=5_000_000),
                  q: str | None = Query(None, max_length=60),
                  limit: int = Query(100, ge=1, le=100)) -> list[DestinoSummary]:
    """Catálogo de destinos con filtros opcionales por región, departamento, costo y texto."""
    df = get_service(request).destinos
    if region:
        df = df[df["region"].map(normalize_text) == normalize_text(region)]
    if departamento:
        df = df[df["departamento"].map(normalize_text) == normalize_text(departamento)]
    if max_costo_diario:
        df = df[df["costo_diario_cop"] <= max_costo_diario]
    if q:
        needle = normalize_text(q)
        df = df[(df["nombre"] + " " + df["estilo_tags"] + " " + df["descripcion"]).map(normalize_text).str.contains(needle, regex=False)]
    return [DestinoSummary(id=int(r.id), nombre=r.nombre, departamento=r.departamento, region=r.region,
                           costo_diario_cop=int(r.costo_diario_cop), clima=r.clima,
                           estilo_tags=split_pipe(r.estilo_tags), imagen_url=r.imagen_url,
                           mejor_temporada=r.mejor_temporada)
            for r in df.head(limit).itertuples()]
