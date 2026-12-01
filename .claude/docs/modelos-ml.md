# Modelos de ML — guía corta

**Para qué:** saber cómo puntúa cada modelo sin leer el código.

**Recomendador (destinos):** `ml_score = 0.60·contenido + 0.25·afinidad de clúster + 0.15·ajuste al presupuesto`.
- Contenido: coseno TF-IDF entre perfil (mensaje sin ubicaciones + estilos + palabras del léxico) y el destino, normalizado contra la mejor opción elegible.
- Clúster: K-Means sobre costo (log), clima y estilos; k entre 4 y 9 por silhouette.
- Filtro duro RN-01: `costo_diario_cop * dias <= presupuesto`.

**Hoteles:** `ml_score = 0.60·aspectos + 0.30·sentimiento + 0.10·relevancia`.
- Aspectos: ubicación 30%, calidad-precio 30%, servicio 25%, limpieza 15%.
- Filtro duro: `precio_noche_cop * noches <= presupuesto`.

**Pasos para reentrenar:** `python -m src.ml_core.train_models` → revisa `models/metrics.json`.
