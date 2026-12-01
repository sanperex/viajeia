✅ TASKS.md
Etapa 5 · Implementación
¿Para qué sirve? Convierte el plan técnico en actividades pequeñas que los aprendices o agentes de IA puedan implementar, probar y marcar como terminadas.
Cada tarea debe tener un objetivo claro, requisitos relacionados y una forma de comprobar su finalización.

TASKS.md — ViajaIA: Asistente Inteligente de Turismo Multimodal

Proyecto: ViajaIA (Asistente Conversacional Multimodal basado en Machine Learning para la Recomendación Personalizada de Destinos y Experiencias Turísticas)
Versión: 1.0
Responsable: Emanuel Ocampo Tobón y Santiago Pérez Calle
Fecha: 30/11/2026

1. Objetivo
Organizar las actividades necesarias para desarrollar ViajaIA: Asistente Inteligente de Turismo Multimodal, siguiendo el plan técnico y los requisitos definidos.

2. Reglas de ejecución
1. Implementar las tareas en el orden acordado.
2. Leer las especificaciones antes de programar.
3. No desarrollar funcionalidades fuera del alcance.
4. Revisar los cambios generados por IA.
5. Ejecutar las pruebas correspondientes.
6. Registrar errores y bloqueos.
7. Marcar una tarea como terminada únicamente cuando exista evidencia de su cumplimiento.

3. Estados de las tareas
- Pendiente: no se ha iniciado.
- En progreso: se encuentra en desarrollo.
- Bloqueada: existe un impedimento.
- En revisión: requiere validación.
- Completada: cumple los criterios establecidos.

4. Fase 1. Preparación del proyecto
T01. Configuración del repositorio, arquitectura base y entornos
Objetivo: Inicializar el repositorio Git, crear la estructura de carpetas definida en PLAN.md y configurar los entornos de Python (FastAPI/ML) y Node.js (React + Vite + Tailwind).
Requisitos relacionados: RNF-01, RNF-04
Archivos involucrados: `requirements.txt`, `src/frontend/package.json`, `.gitignore`, estructura de directorios `src/`, `data/`, `models/`, `notebooks/`, `tests/`.
Actividades:
- [x] Crear estructura de carpetas del proyecto (`backend`, `ml_core`, `frontend`, `data`, `models`, `notebooks`, `tests`).
- [x] Configurar entorno virtual de Python e instalar dependencias (`fastapi`, `uvicorn`, `scikit-learn`, `pandas`, `numpy`, `joblib`, `pydantic`; spaCy quedó opcional, ver CONSTITUTION §11).
- [x] Inicializar proyecto frontend con React + Vite + Tailwind CSS.
Criterio de finalización:
El entorno virtual de Python y el servidor de desarrollo de Vite arrancan sin errores de dependencias.
Evidencia: `requirements.txt` con versiones exactas, `.venv` creado, `npm run build` sin errores y `GET /api/health` en estado `ok`.
Responsable: Santiago Pérez Calle
Estado: Completada

T02. Curación y procesamiento de datasets turísticos y de reseñas
Objetivo: Construir y limpiar el dataset base de 100 a 300 destinos turísticos y la tabla de hoteles con reseñas históricas a partir de fuentes abiertas (Kaggle/TripAdvisor).
Requisitos relacionados: RF-04, RF-06
Archivos involucrados: `src/ml_core/build_datasets.py`, `data/processed/destinos_colombia.csv`, `data/processed/hoteles_colombia.csv`
Actividades:
- [x] Recopilar datos de destinos y hoteles acotados a Colombia (100 destinos reales en 28 departamentos, 201 hoteles; precios, puntajes y reseñas sintéticas de demostración).
- [x] Limpiar valores nulos y estandarizar columnas (nombre, región, presupuesto mínimo/medio, etiquetas de estilo, clima, actividades y reseñas).
Criterio de finalización: Archivos CSV procesados guardados en `data/processed/` sin valores corruptos y con al menos 100 registros válidos de destinos.
Evidencia: `python -m src.ml_core.build_datasets` genera 100 destinos y 201 hoteles sin nulos (validado con `assert` en el script).
Responsable: Emanuel Ocampo Tobón
Estado: Completada

5. Fase 2. Desarrollo de funcionalidades
T03. Módulo NLP: Clasificador de Intención y Extractor de Entidades (NER)
Objetivo: Entrenar y encapsular el modelo de comprensión de lenguaje natural en español para detectar intenciones (A: Exploración, B: Búsqueda específica, C: Plan cerrado) y extraer variables clave del viajero.
Requisitos relacionados: RF-01, RF-02, RF-03
Módulo: `src/ml_core/nlp_engine.py`
Actividades:
- [x] Crear archivos necesarios.
- [x] Implementar la funcionalidad.
- [x] Manejar errores previstos.
- [x] Verificar el comportamiento.
Criterio de finalización:
El módulo clasifica correctamente mensajes de prueba en las 3 intenciones, extrae presupuesto, días, destino y estilo, e identifica qué variables críticas faltan.
Evidencia: `models/metrics.json` (hold-out 100%, CV5 F1 100%, set escrito a mano 22/22) y pruebas en `tests/test_ml_and_api.py`.
Responsable: Santiago Pérez Calle
Estado: Completada

T04. Sistema de Recomendación Híbrido y Motor de Ranking de Hoteles
Objetivo: Implementar el recomendador de destinos (TF-IDF + similitud coseno + clustering filtrado estricto por presupuesto) y el ranker Top 5 de hoteles/lugares mediante análisis de sentimiento y scoring ponderado.
Requisitos relacionados: RF-04, RF-05, RF-06, RF-07
Actividades:
- [x] Entrenar y serializar en `models/` los vectorizadores TF-IDF, modelos de clustering (K-Means, k=8 por silhouette) y analizador de sentimiento.
- [x] Implementar `src/ml_core/recommender.py` y `src/ml_core/hotel_ranker.py` generando justificaciones textuales y puntuaciones ML.
- [x] Validar que ninguna recomendación exceda el presupuesto del usuario.
Criterio de finalización: Ambos motores devuelven listas rankeadas con puntuación, etiquetas y justificación cumpliendo estrictamente el límite presupuestal.
Evidencia: 42 combinaciones presupuesto × días × estilos y todos los hoteles por destino verificados en `tests/test_ml_and_api.py` sin exceder el presupuesto.
Responsable: Emanuel Ocampo Tobón
Estado: Completada

6. Fase 3. Interfaz e integración
T05. Implementación de API REST en FastAPI e Interfaz Web Conversacional Multimodal
Objetivo: Exponer los módulos de ML mediante endpoints en FastAPI y construir la interfaz web tipo chat en React con soporte de voz (Web Speech API / TTS), chips rápidos y tarjetas visuales interactivas.
Requisitos relacionados: RF-08, RF-09, RF-10
Actividades:
- [x] Crear componentes visuales.
- [x] Conectar la interfaz con los servicios.
- [x] Mostrar mensajes de error.
- [x] Verificar las interacciones.
Criterio de finalización: La interfaz web permite conversar por texto y voz, muestra ondas de audio al hablar y renderiza tarjetas visuales enriquecidas con datos de destinos y hoteles.
Evidencia: Interfaz probada en navegador contra la API real (tarjetas de destinos y hoteles, modo claro/oscuro, vista móvil y error con backend apagado). Dictado por voz pendiente de prueba manual con micrófono.
Responsable: Santiago Pérez Calle y Emanuel Ocampo Tobón
Estado: En revisión

T06. Integración de flujo conversacional completo y gestión de contexto
Objetivo: Conectar el flujo completo entre Frontend, FastAPI y los 4 módulos de ML, asegurando la formulación de 1 o 2 preguntas cortas cuando falten datos clave del viaje.
Actividades:
- [x] Conectar los componentes.
- [x] Verificar el flujo completo.
- [x] Corregir errores de integración.
Criterio de finalización: El usuario puede completar un flujo desde una consulta ambigua hasta obtener tarjetas recomendadas sin fallos de comunicación entre cliente y servidor.
Evidencia: Pruebas de API multi-turno (`test_chat_multi_turn_context`, `test_followup_inherits_previous_intent`) y flujo A → C probado en el navegador.
Responsable: Santiago Pérez Calle y Emanuel Ocampo Tobón
Estado: Completada

7. Fase 4. Pruebas
T07. Ejecutar pruebas funcionales
Objetivo: comprobar el cumplimiento de los requisitos.
Actividades:
- [x] Probar los escenarios definidos.
- [x] Registrar resultados observados.
- [x] Comparar resultados con criterios de aceptación.
- [x] Documentar defectos.
- [x] Corregir defectos prioritarios.
- [x] Repetir las pruebas afectadas.
Criterio de finalización:
Cumplimiento del 100% de los requisitos obligatorios y cero errores críticos abiertos en el flujo principal y restricción de presupuesto.
Evidencia: `python -m pytest -q` → 93 pruebas aprobadas (CP-01, CP-02, CP-03 y RN-01). CP-04 (voz) requiere prueba manual.
Responsable: Emanuel Ocampo Tobón y Santiago Pérez Calle
Estado: Completada

8. Fase 5. Documentación y entrega
T08. Preparar documentación
Actividades:
- [x] Crear o actualizar README.md.
- [x] Documentar la instalación.
- [x] Documentar la ejecución.
- [x] Explicar las funcionalidades.
- [x] Registrar limitaciones conocidas.
Estado: Completada

T09. Preparar entrega final
Actividades:
- [ ] Revisar los requisitos.
- [ ] Verificar las restricciones.
- [ ] Comprobar la ejecución.
- [ ] Organizar el repositorio.
- [ ] Preparar la demostración.
- [ ] Entregar las evidencias.
Estado: Pendiente

9. Registro de errores
| ID | Error | Tarea relacionada | Estado |
| :--- | :--- | :--- | :--- |
| BUG-01 | `ReferenceError: module is not defined in ES module scope` en `postcss.config.js` al usar `"type": "module"` con Vite | T01 / T05 | Resuelto |
| BUG-02 | Nombres de zona ("Eje Cafetero") en el mensaje sesgaban la similitud coseno | T04 | Resuelto (se quitan ubicaciones del perfil TF-IDF) |
| BUG-03 | Estilos opuestos (playa + frío) se acumulaban al cambiar de tema en el chat | T06 | Resuelto |
| BUG-04 | CORS fallaba si Vite usaba un puerto distinto a 5173 | T05 | Resuelto (regex para localhost) |

10. Registro de avance
| ID | Tarea | Responsable | Estado | Evidencia |
| :--- | :--- | :--- | :--- | :--- |
| T01 | Configuración del repositorio, arquitectura base y entornos | Santiago Pérez Calle | Completada | `.venv`, `requirements.txt`, build de Vite |
| T02 | Curación y procesamiento de datasets turísticos y de reseñas | Emanuel Ocampo Tobón | Completada | `build_datasets.py`, 100 destinos / 201 hoteles |
| T03 | Módulo NLP | Santiago Pérez Calle | Completada | `models/metrics.json`, pruebas NLP |
| T04 | Recomendador híbrido y ranker de hoteles | Emanuel Ocampo Tobón | Completada | Pruebas RN-01 |
| T05 | API REST e interfaz multimodal | Ambos | En revisión | Falta prueba manual de voz |
| T06 | Flujo conversacional completo | Ambos | Completada | Pruebas multi-turno |
| T07 | Pruebas funcionales | Ambos | Completada | 93 pruebas aprobadas |
| T08 | Documentación | Ambos | Completada | `README.md` |

11. Checklist final del proyecto
- [ ] Todas las tareas obligatorias están completadas. (T05 en revisión: voz; T09 pendiente)
- [x] Se cumplen los requisitos funcionales.
- [x] Se respetan los requisitos no funcionales.
- [x] Las pruebas están documentadas.
- [x] Se verificaron los criterios de aceptación.
- [x] No existen errores críticos pendientes.
- [x] El repositorio está organizado.
- [x] La documentación está actualizada.

12. Resultado final
Estado del proyecto: Funcional (pendiente prueba manual de voz y entrega final T09)
Funcionalidades completadas: 4 de 4 (NLP, Recomendador híbrido, Ranking de hoteles, Interfaz multimodal conectada)
Pruebas realizadas: 93 automáticas (pytest) + pruebas en navegador (flujo A → C, modo claro/oscuro, móvil, backend apagado)
Errores pendientes: 0 críticos
Observaciones: Precios, puntajes y reseñas de hoteles son datos sintéticos de demostración; los nombres de destinos y hoteles son reales.
