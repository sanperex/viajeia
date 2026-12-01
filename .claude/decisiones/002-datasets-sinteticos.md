# 002 — Datos de hoteles sintéticos

**Para qué:** explicar el origen de los datos.

**Decisión (2026-12-01):** nombres reales de destinos y hoteles; precios, puntajes y reseñas de hoteles generados con semilla fija (`build_datasets.py`). Marcado como "datos de demostración" en README y en la UI.

**Por qué:** no hay un dataset abierto colombiano con precios en COP y reseñas por aspecto.

**Cómo cambiarlo:** reemplazar `hoteles_colombia.csv` con las mismas columnas y correr `train_models.py`.
