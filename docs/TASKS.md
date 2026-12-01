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
- [ ] Configurar entorno virtual de Python e instalar dependencias (`fastapi`, `uvicorn`, `scikit-learn`, `pandas`, `numpy`, `spacy`, `joblib`, `pydantic`).
- [x] Inicializar proyecto frontend con React + Vite + Tailwind CSS.
Criterio de finalización:
El entorno virtual de Python y el servidor de desarrollo de Vite arrancan sin errores de dependencias.
Evidencia: Captura de terminal con `pip list` y arranque exitoso de Vite y FastAPI básico.
Responsable: Santiago Pérez Calle
Estado: En progreso

T02. Curación y procesamiento de datasets turísticos y de reseñas
Objetivo: Construir y limpiar el dataset base de 100 a 300 destinos turísticos y la tabla de hoteles con reseñas históricas a partir de fuentes abiertas (Kaggle/TripAdvisor).
Requisitos relacionados: RF-04, RF-06
Archivos involucrados: `data/raw/`, `data/processed/destinos.csv`, `data/processed/hoteles_reseñas.csv`
Actividades:
- [ ] Recopilar datos abiertos de destinos y reseñas de hoteles acotados al alcance geográfico definido.
- [ ] Limpiar valores nulos y estandarizar columnas (nombre, región, presupuesto mínimo/medio, etiquetas de estilo, clima, actividades y reseñas).
Criterio de finalización: Archivos CSV procesados guardados en `data/processed/` sin valores corruptos y con al menos 100 registros válidos de destinos.
Evidencia: Script o notebook de limpieza ejecutado y vista previa de los archivos CSV generados.
Responsable: Emanuel Ocampo Tobón
Estado: Pendiente

5. Fase 2. Desarrollo de funcionalidades
T03. Módulo NLP: Clasificador de Intención y Extractor de Entidades (NER)
Objetivo: Entrenar y encapsular el modelo de comprensión de lenguaje natural en español para detectar intenciones (A: Exploración, B: Búsqueda específica, C: Plan cerrado) y extraer variables clave del viajero.
Requisitos relacionados: RF-01, RF-02, RF-03
Módulo: `src/ml_core/nlp_engine.py`
Actividades:
- [ ] Crear archivos necesarios.
- [ ] Implementar la funcionalidad.
- [ ] Manejar errores previstos.
- [ ] Verificar el comportamiento.
Criterio de finalización:
El módulo clasifica correctamente mensajes de prueba en las 3 intenciones, extrae presupuesto, días, destino y estilo, e identifica qué variables críticas faltan.
Evidencia: Notebook de evaluación con métricas de clasificación y ejecución de pruebas unitarias sobre `nlp_engine.py`.
Responsable: Santiago Pérez Calle
Estado: Pendiente

T04. Sistema de Recomendación Híbrido y Motor de Ranking de Hoteles
Objetivo: Implementar el recomendador de destinos (TF-IDF + similitud coseno + clustering filtrado estricto por presupuesto) y el ranker Top 5 de hoteles/lugares mediante análisis de sentimiento y scoring ponderado.
Requisitos relacionados: RF-04, RF-05, RF-06, RF-07
Actividades:
- [ ] Entrenar y serializar en `models/` los vectorizadores TF-IDF, modelos de clustering (K-Means/DBSCAN) y analizador de sentimiento.
- [ ] Implementar `src/ml_core/recommender.py` y `src/ml_core/hotel_ranker.py` generando justificaciones textuales y puntuaciones ML.
- [ ] Validar que ninguna recomendación exceda el presupuesto del usuario.
Criterio de finalización: Ambos motores devuelven listas rankeadas con puntuación, etiquetas y justificación cumpliendo estrictamente el límite presupuestal.
Evidencia: Salida JSON verificada en pruebas unitarias de `recommender.py` y `hotel_ranker.py`.
Responsable: Emanuel Ocampo Tobón
Estado: Pendiente

6. Fase 3. Interfaz e integración
T05. Implementación de API REST en FastAPI e Interfaz Web Conversacional Multimodal
Objetivo: Exponer los módulos de ML mediante endpoints en FastAPI y construir la interfaz web tipo chat en React con soporte de voz (Web Speech API / TTS), chips rápidos y tarjetas visuales interactivas.
Requisitos relacionados: RF-08, RF-09, RF-10
Actividades:
- [x] Crear componentes visuales.
- [ ] Conectar la interfaz con los servicios.
- [x] Mostrar mensajes de error.
- [x] Verificar las interacciones.
Criterio de finalización: La interfaz web permite conversar por texto y voz, muestra ondas de audio al hablar y renderiza tarjetas visuales enriquecidas con datos de destinos y hoteles.
Evidencia: Capturas de pantalla de la interfaz en funcionamiento (chat, micrófono activo y tarjetas de recomendación).
Responsable: Santiago Pérez Calle y Emanuel Ocampo Tobón
Estado: En progreso

T06. Integración de flujo conversacional completo y gestión de contexto
Objetivo: Conectar el flujo completo entre Frontend, FastAPI y los 4 módulos de ML, asegurando la formulación de 1 o 2 preguntas cortas cuando falten datos clave del viaje.
Actividades:
- [ ] Conectar los componentes.
- [ ] Verificar el flujo completo.
- [ ] Corregir errores de integración.
Criterio de finalización: El usuario puede completar un flujo desde una consulta ambigua hasta obtener tarjetas recomendadas sin fallos de comunicación entre cliente y servidor.
Evidencia: Video corto o registro de pruebas de extremo a extremo en los tres escenarios de intención.
Responsable: Santiago Pérez Calle y Emanuel Ocampo Tobón
Estado: Pendiente

7. Fase 4. Pruebas
T07. Ejecutar pruebas funcionales
Objetivo: comprobar el cumplimiento de los requisitos.
Actividades:
- [ ] Probar los escenarios definidos.
- [ ] Registrar resultados observados.
- [ ] Comparar resultados con criterios de aceptación.
- [ ] Documentar defectos.
- [ ] Corregir defectos prioritarios.
- [ ] Repetir las pruebas afectadas.
Criterio de finalización:
Cumplimiento del 100% de los requisitos obligatorios y cero errores críticos abiertos en el flujo principal y restricción de presupuesto.
Evidencia: matriz de pruebas.
Responsable: Emanuel Ocampo Tobón y Santiago Pérez Calle
Estado: Pendiente

8. Fase 5. Documentación y entrega
T08. Preparar documentación
Actividades:
- [ ] Crear o actualizar README.md.
- [ ] Documentar la instalación.
- [ ] Documentar la ejecución.
- [ ] Explicar las funcionalidades.
- [ ] Registrar limitaciones conocidas.
Estado: Pendiente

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

10. Registro de avance
| ID | Tarea | Responsable | Estado | Evidencia |
| :--- | :--- | :--- | :--- | :--- |
| T01 | Configuración del repositorio, arquitectura base y entornos | Santiago Pérez Calle | En progreso | Frontend React + Vite + Tailwind ejecutando localmente |
| T02 | Curación y procesamiento de datasets turísticos y de reseñas | Emanuel Ocampo Tobón | Pendiente | Pendiente de ejecución |

11. Checklist final del proyecto
- [ ] Todas las tareas obligatorias están completadas.
- [ ] Se cumplen los requisitos funcionales.
- [ ] Se respetan los requisitos no funcionales.
- [ ] Las pruebas están documentadas.
- [ ] Se verificaron los criterios de aceptación.
- [ ] No existen errores críticos pendientes.
- [ ] El repositorio está organizado.
- [ ] La documentación está actualizada.

12. Resultado final
Estado del proyecto: En progreso
Funcionalidades completadas: 1 de 4 (Interfaz Multimodal Frontend en vista previa local)
Pruebas realizadas: 1 (Compilación y renderizado local de Vite)
Errores pendientes: 0
Observaciones: Documentación SDD (`CONSTITUTION.md`, `PROJECT_SPEC.md`, `PLAN.md`, `TASKS.md`) completada y frontend operativo.