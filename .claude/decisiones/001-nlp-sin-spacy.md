# 001 — NLP sin spaCy

**Para qué:** dejar claro por qué el NLP no usa spaCy/Transformers aunque la CONSTITUTION v1.0 los listaba.

**Decisión (2026-12-01):** intención con TF-IDF (palabras + caracteres) + Regresión Logística; entidades con gazetteer del catálogo + regex en español colombiano.

**Por qué:** liviano (sin descargar modelos), explicable y rápido. Acierta 22/22 en el set escrito a mano.

**Consecuencia:** spaCy queda opcional. Registrado en CONSTITUTION §11, PLAN §16 y SPEC §25.

**Ejemplo:** "2 palos para 5 días con mi novia" → presupuesto 2.000.000, 5 días, pareja.
