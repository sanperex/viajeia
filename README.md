# ViajaIA — Asistente Inteligente de Turismo Multimodal 🇨🇴

Asistente conversacional (texto y voz) que recomienda destinos y hoteles **100% de Colombia**, con precios en **pesos colombianos (COP)** y modelos de Machine Learning reales. Nunca recomienda algo que supere tu presupuesto.

- **NLP**: clasificador de intenciones (TF-IDF + Regresión Logística) y extractor de entidades en español colombiano ("800 mil", "2 palos", "fin de semana", "Eje Cafetero"...).
- **Recomendador híbrido**: TF-IDF + similitud coseno + clústeres K-Means + filtro estricto de presupuesto.
- **Ranking de hoteles**: sentimiento de reseñas + puntaje ponderado (Ubicación 30%, Calidad-precio 30%, Servicio 25%, Limpieza 15%).
- **Interfaz**: React + Tailwind, voz `es-CO` con onda de audio, modo manos libres, historial en el navegador.

## Requisitos

- Python 3.11 o superior (probado con 3.12)
- Node.js 18 o superior (probado con 24)
- Navegador Chrome o Edge para la voz

## Instalación (una sola vez)

Desde la raíz del repositorio, en PowerShell:

```powershell
python -m venv .venv
```

```powershell
.venv\Scripts\python -m pip install -r requirements.txt
```

```powershell
npm --prefix src/frontend install
```

Los datasets y modelos ya vienen generados. Para reconstruirlos:

```powershell
.venv\Scripts\python -m src.ml_core.build_datasets
```

```powershell
.venv\Scripts\python -m src.ml_core.train_models
```

## Levantar la aplicación

**Atajo en Windows:** doble clic en `iniciar.bat`. Instala lo que falte, abre el backend y el frontend en dos ventanas y abre el navegador.

Manual:

Abre **dos terminales** en la raíz del repositorio.

**Terminal 1 — Backend (FastAPI en el puerto 8000):**

```powershell
.venv\Scripts\python -m uvicorn src.backend.main:app --reload --port 8000
```

**Terminal 2 — Frontend (Vite en el puerto 5173):**

```powershell
npm --prefix src/frontend run dev
```

Abre <http://localhost:5173>. Si el backend está apagado, la interfaz lo avisa y permite reintentar.
Documentación interactiva de la API: <http://localhost:8000/docs>.

Para apuntar a otro backend, crea `src/frontend/.env` con `VITE_API_URL=http://mi-servidor:8000`.

## Pruebas

```powershell
.venv\Scripts\python -m pytest -q
```

Cubre las 3 intenciones, la extracción de presupuesto y días, las preguntas aclaratorias, que ninguna recomendación supere el presupuesto (RN-01) y los endpoints de la API.

## Endpoints

| Método | Ruta | Qué hace |
|---|---|---|
| GET | `/api/health` | Estado de los modelos y tamaño de los datasets |
| POST | `/api/chat` | Recibe `{ message, context }` y devuelve respuesta, intención, tarjetas y contexto actualizado |
| GET | `/api/destinos` | Catálogo con filtros `region`, `departamento`, `max_costo_diario`, `q`, `limit` |

Ejemplo:

```json
POST /api/chat
{ "message": "Tengo $900.000 COP para un fin de semana de naturaleza en el Eje Cafetero", "context": {} }
```

## Flujo conversacional

1. El mensaje (escrito o dictado) llega a `/api/chat`.
2. `nlp_engine` detecta la intención y extrae presupuesto, días, destino, estilo y acompañantes.
3. Si falta presupuesto o días, responde con 1 o 2 preguntas cortas y sin tarjetas.
4. Con el perfil completo:
   - **Intención A (Exploración)** → `recommender` devuelve el Top 5 de destinos.
   - **Intención B (Búsqueda específica)** → información del destino y si cabe en el presupuesto, más alternativas parecidas.
   - **Intención C (Hospedaje)** → `hotel_ranker` devuelve el Top 5 de hoteles.
5. El frontend guarda el contexto y lo reenvía en cada turno.

## Estructura

```text
data/processed/     destinos_colombia.csv (100) y hoteles_colombia.csv (201)
models/             artefactos .joblib + metrics.json
notebooks/          entrenamiento_modelos.ipynb
src/ml_core/        build_datasets, train_models, nlp_engine, recommender, hotel_ranker, speech_service
src/backend/        main.py (FastAPI), schemas/travel.py, services/chat_service.py
src/frontend/       React + Vite + Tailwind (App, Sidebar, RecommendationCard, VoiceControls...)
tests/              test_ml_and_api.py
docs/               CONSTITUTION, PROJECT_SPEC, PLAN, TASKS
```

## Limitaciones conocidas

- **Datos de demostración**: los nombres de destinos y hoteles son reales, pero los precios, puntajes y reseñas de hoteles son **sintéticos** (generados con semilla fija). No son opiniones reales.
- Los costos de destinos son estimados por persona (alojamiento medio, comida y transporte local); no incluyen tiquetes hasta el destino.
- El corpus de intenciones y de sentimiento se generó con plantillas; las métricas del hold-out son altas por eso. El set escrito a mano es la mejor referencia.
- El dictado por voz depende del navegador (Chrome/Edge) y de conexión a internet.
- Fotos: Unsplash. Varias fotos representan la región, no el sitio exacto.

## Autores

Emanuel Ocampo Tobón y Santiago Pérez Calle.
