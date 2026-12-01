📜 CONSTITUTION.md
Plantilla 1. CONSTITUTION.md
Etapa 1 · Constitución
¿Para qué sirve? Establece las reglas que deben respetar los desarrolladores y los agentes de inteligencia artificial durante todo el proyecto.
Antes de comenzar, responde: ¿qué tecnologías utilizaré?, ¿qué prácticas seguiré?, ¿qué está prohibido?, ¿cómo controlaré la calidad?

CONSTITUTION.md — ViajaIA: Asistente Inteligente de Turismo Multimodal

Proyecto: ViajaIA (Asistente Conversacional Multimodal basado en Machine Learning para la Recomendación Personalizada de Destinos y Experiencias Turísticas)
Versión: 1.0
Responsable: Emanuel Ocampo Tobón y Santiago Pérez Calle
Fecha: 30/11/2026

1. Propósito
Este documento establece los principios, tecnologías, convenciones y restricciones que deben respetarse durante el desarrollo del proyecto ViajaIA.
Las reglas aquí definidas aplican tanto al equipo de desarrollo como a las herramientas de inteligencia artificial utilizadas.

2. Tecnologías obligatorias
| Tecnología | Uso dentro del proyecto |
| :--- | :--- |
| Python | Lenguaje principal en el backend para el entrenamiento, procesamiento de datos y exposición de los modelos de Machine Learning. |
| JavaScript / JSX | Lenguaje de programación en el frontend para la lógica de la interfaz conversacional, manejo de estados y grabación de audio. |
| React + Vite + Tailwind CSS | Framework y herramientas de frontend para construir la interfaz web tipo chat fluida, grabación de voz desde el navegador y renderizado de tarjetas dinámicas de hoteles y destinos. |
| FastAPI | Framework de backend para servir los modelos de Machine Learning mediante API REST de forma rápida y asíncrona. |
| scikit-learn, pandas y numpy | Bibliotecas de Machine Learning y análisis de datos para clustering (K-Means/DBSCAN), cálculo de similitud coseno, clasificación de intenciones y scoring ponderado. |
| spaCy / Transformers (BERT / DistilBERT) | Opcional: en v1.1 el NER se resolvió con gazetteer + regex y la intención con TF-IDF + Regresión Logística (ver registro de cambios). |
| Web Speech API / Whisper | Herramientas de interfaz multimodal para entrada de voz a texto (Speech-to-Text) y síntesis de salida por voz (Text-to-Speech). |
| Jupyter Notebooks / Datasets abiertos (Kaggle) | Entorno de experimentación y entrenamiento previo de los modelos utilizando datos turísticos y reseñas (TripAdvisor, Google Places/Booking). |

3. Principios de desarrollo
- Organización del código: Separar estrictamente el proyecto en módulos independientes: `frontend` (interfaz web), `backend` (API REST con FastAPI), `ml_core` (entrenamiento y serialización de modelos) y `data` (datasets limpios y procesados).
- Separación de responsabilidades: La interfaz gráfica en React no debe contener lógica de procesamiento de datos, algoritmos de recomendación ni reglas de negocio; toda inferencia debe ejecutarse en el backend.
- Manejo de errores: Implementar manejo explícito de excepciones tanto en los endpoints de FastAPI como en la captura de audio del navegador, devolviendo respuestas controladas cuando falte información del usuario o falle la transcripción de voz.
- Documentación: Documentar claramente los endpoints de la API, el esquema de variables de entrada/salida de los modelos de ML y el flujo conversacional de intenciones (Exploración, Búsqueda específica y Plan cerrado).
- Pruebas y validación: Validar y evaluar los modelos de clasificación de intenciones, clustering y análisis de sentimiento en notebooks antes de serializarlos e integrarlos al backend.

4. Convenciones de programación
Nombres de archivos
- Backend y scripts de ML (Python): utilizar `snake_case` (ej. `intent_classifier.py`, `recommendation_engine.py`, `train_models.py`).
- Frontend (Componentes React): utilizar `PascalCase` para componentes (ej. `ChatWindow.jsx`, `DestinationCard.jsx`, `VoiceRecorder.jsx`) y `camelCase` para utilidades o servicios (ej. `apiClient.js`).

Nombres de variables y funciones
- Python (Backend y ML): `snake_case` para variables y funciones (ej. `extract_travel_entities()`, `calculate_cosine_similarity()`) y `PascalCase` para clases y esquemas Pydantic.
- JavaScript (Frontend): `camelCase` para variables, estados y funciones (ej. `userBudget`, `handleVoiceInput()`) y `UPPER_SNAKE_CASE` para constantes globales.

Organización del código
- Dividir el núcleo de Machine Learning en sus 4 módulos funcionales: NLP (intenciones y NER), Sistema de Recomendación Híbrido, Motor de Ranking de Hoteles/Lugares y Procesamiento Multimodal (voz/texto).
- Mantener los modelos ya entrenados serializados en una carpeta dedicada para evitar reentrenamientos en tiempo de ejecución.

Comentarios y documentación
- Incluir docstrings en todas las funciones de entrenamiento, preprocesamiento de texto y endpoints de FastAPI explicando parámetros de entrada, formato de retorno y lógica de puntuación.
- Comentar bloques complejos de vectorización (TF-IDF/embeddings), reglas de filtrado por presupuesto y cálculos de scoring ponderado.

5. Restricciones no negociables
El proyecto NO debe:
- Incorporar funcionalidades adicionales fuera del alcance turístico multimodal (exploración, búsqueda específica y ranking de hoteles/experiencias) sin aprobación previa del equipo.
- Ejecutar entrenamiento pesado de modelos de Machine Learning directamente dentro de las peticiones HTTP del usuario en tiempo real.
- Recomendar destinos, hoteles o actividades que excedan el rango de presupuesto explícitamente indicado por el usuario.
- Depender exclusivamente de filtros estáticos rígidos sin pasar por el procesamiento de lenguaje natural y los modelos propios de recomendación.

6. Reglas de seguridad y privacidad
- Información que debe protegerse: Claves de API (como credenciales de Whisper u otros servicios), configuraciones internas del servidor y datos personales o preferencias sensibles ingresadas en el historial de conversación.
- Datos que no deben almacenarse: No almacenar grabaciones de audio sin procesar ni datos personales identificables (documentos de identidad, datos bancarios o ubicación exacta en tiempo real) de los usuarios.
- Validaciones que deben realizarse: Validar y sanitizar todas las entradas de texto y transcripciones de voz mediante esquemas Pydantic en FastAPI, verificando tipos de datos, rangos numéricos válidos para presupuestos y duración de días de viaje.
- Uso de servicios externos: Se permite el uso de Web Speech API del navegador y datasets públicos de Kaggle para entrenamiento, así como APIs de transcripción (Whisper) siempre que las credenciales se gestionen mediante variables de entorno (`.env`) y nunca en el código fuente.

7. Reglas para trabajar con IA
La IA debe:
1. Leer los documentos del proyecto antes de implementar.
2. Respetar las tecnologías definidas.
3. Seguir la arquitectura aprobada.
4. No inventar funcionalidades.
5. Implementar tareas de manera controlada.
6. Explicar los cambios realizados.
7. Informar dudas o contradicciones.
8. No declarar pruebas exitosas sin evidencia.

8. Control de versiones
Herramienta: Git y GitHub
Reglas:
- Convención para mensajes de commit: Utilizar el estándar Conventional Commits con prefijos claros (`feat:`, `fix:`, `docs:`, `ml:`, `refactor:`, `style:`) seguidos de una descripción breve en español (ej. `ml: entrenar clasificador de intenciones con TF-IDF`).
- Uso de ramas, cuando corresponda: Trabajar sobre una rama principal `main` estable, una rama `develop` para integración y ramas específicas por módulo o integrante (`feature/nlp-module`, `feature/chat-ui`, `feature/hotel-ranking`).
- Frecuencia de integración de cambios: Realizar commits pequeños y atómicos al finalizar cada subtarea funcional e integrar hacia `develop` mediante Pull Requests revisados entre ambos integrantes al menos una vez por semana o al completar cada módulo.

9. Gestión de cambios
Cuando sea necesario cambiar una regla:
1. Registrar el cambio propuesto.
2. Explicar la justificación.
3. Evaluar sus consecuencias.
4. Obtener aprobación.
5. Actualizar los documentos correspondientes.

10. Checklist de aprobación
- [x] Se definieron las tecnologías.
- [x] Se establecieron los principios de desarrollo.
- [x] Se documentaron las restricciones.
- [x] Se definieron las reglas para la IA.
- [x] Se identificaron consideraciones de seguridad.
- [ ] La constitución fue revisada y aprobada.

Estado: En revisión

11. Registro de cambios
| Versión | Fecha | Cambio | Justificación | Aprobó |
| :--- | :--- | :--- | :--- | :--- |
| 1.1 | 01/12/2026 | spaCy/Transformers pasan a ser opcionales; NLP con scikit-learn (TF-IDF + Regresión Logística) y NER con gazetteer + regex en español colombiano. | Modelos livianos, explicables y sin descargas pesadas; precisión 100% en el set de prueba escrito a mano. | Santiago Pérez Calle |
