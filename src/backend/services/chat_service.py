"""Orquestación del flujo conversacional: NLP -> Recomendador o Ranker -> respuesta.

Flujo por intención:

* **A (Exploración)**: requiere presupuesto y días; recomienda Top 5 destinos.
* **B (Búsqueda específica)**: describe el destino elegido y, con presupuesto y
  días, verifica si cabe (RN-01) y sugiere alternativas parecidas.
* **C (Plan cerrado / Hospedaje)**: requiere destino, presupuesto y noches;
  devuelve el Top 5 de hoteles.

Si faltan datos se responden 1 o 2 preguntas cortas sin tarjetas (RN-02).
"""

from __future__ import annotations

import re
import unicodedata
from typing import Any

import pandas as pd

from src.ml_core.hotel_ranker import HotelRanker
from src.ml_core.nlp_engine import NLPEngine
from src.ml_core.recommender import HybridRecommender, format_cop

# Lugares fuera de Colombia que la gente pide seguido (RN: solo turismo nacional).
FOREIGN_PLACES = [
    "paris", "francia", "europa", "españa", "espana", "madrid", "barcelona", "italia", "roma",
    "londres", "miami", "nueva york", "new york", "estados unidos", "orlando", "cancun", "mexico",
    "peru", "machu picchu", "cusco", "ecuador", "galapagos", "brasil", "rio de janeiro", "argentina",
    "buenos aires", "chile", "punta cana", "republica dominicana", "aruba", "curazao", "panama",
    "japon", "tokio", "dubai", "venezuela", "costa rica", "cuba", "disney",
]


def _normalize(text: str) -> str:
    """Minúsculas y sin tildes para comparar palabras."""
    text = unicodedata.normalize("NFKD", text.lower())
    return "".join(c for c in text if not unicodedata.combining(c))


class ChatService:
    """Coordina los modelos de ML para responder un turno del chat."""

    def __init__(self, nlp: NLPEngine, recommender: HybridRecommender, ranker: HotelRanker):
        """Recibe los tres motores ya cargados en memoria (sin reentrenar)."""
        self.nlp = nlp
        self.recommender = recommender
        self.ranker = ranker
        self.destinos: pd.DataFrame = recommender.destinos

    # ------------------------------------------------------------------
    def handle(self, message: str, context: dict[str, Any]) -> dict[str, Any]:
        """Procesa un mensaje y devuelve el diccionario compatible con ``ChatResponse``."""
        analysis = self.nlp.analyze(message, context)
        ctx = analysis["context"]
        ctx["turnos"] = int(ctx.get("turnos") or 0) + 1
        intent = analysis["intent"]
        clean_message = self.nlp.extractor.strip_locations(message)
        shortcut = self._shortcut_reply(message, analysis["entities"])

        if shortcut:
            reply, cards, suggestions = shortcut
            analysis["needs_clarification"], analysis["clarification_questions"] = False, []
        elif intent == "INTENCION_C":
            reply, cards, suggestions = self._handle_hotels(analysis, ctx, clean_message)
        elif intent == "INTENCION_B":
            reply, cards, suggestions = self._handle_specific(analysis, ctx)
        else:
            reply, cards, suggestions = self._handle_exploration(analysis, ctx, clean_message)

        return {
            "reply": reply, "intent": intent, "intent_label": analysis["intent_label"],
            "confidence": analysis["confidence"], "needs_clarification": analysis["needs_clarification"],
            "clarification_questions": analysis["clarification_questions"], "cards": cards,
            "context": ctx, "entities": analysis["entities"], "suggestions": suggestions,
        }

    # ------------------------------------------------------------------
    @staticmethod
    def _shortcut_reply(message: str, entities: dict[str, Any]) -> tuple[str, list, list[str]] | None:
        """Respuestas fijas para saludos, agradecimientos y destinos fuera de Colombia."""
        text = _normalize(message)
        has_data = any(entities.get(k) for k in ("presupuesto_cop", "dias", "noches", "destino",
                                                  "departamento", "region", "estilos"))
        starters = ["Tengo $1.000.000 para 4 días de playa", "Un fin de semana frío en Boyacá",
                    "Hoteles en Cartagena con $1.200.000"]
        foreign = next((place for place in FOREIGN_PLACES if re.search(rf"\b{place}\b", text)), None)
        if foreign and not entities.get("destino") and not entities.get("departamento"):
            return (f"Solo recomiendo destinos dentro de Colombia, así que no puedo ayudarte con "
                    f"{foreign.title()}. Si quieres, te busco algo parecido aquí: playa, montaña, "
                    f"ciudad o naturaleza.", [], starters)
        if has_data or len(text.split()) > 6:
            return None
        if re.search(r"\b(gracias|muchas gracias|chao|adios|hasta luego|bye)\b", text):
            return ("¡Con gusto! Cuando quieras planear otro viaje por Colombia, aquí estoy. 🇨🇴", [], starters)
        if re.search(r"\b(hola|buenas|buenos dias|buenas tardes|buenas noches|hey|que tal|saludos)\b", text):
            return ("¡Hola! Soy ViajaIA. Cuéntame tu presupuesto en pesos, cuántos días tienes y qué te "
                    "gusta (playa, montaña, cultura…) y te recomiendo destinos y hoteles en Colombia.",
                    [], starters)
        return None

    @staticmethod
    def _profile_summary(ctx: dict[str, Any]) -> str:
        """Frase corta con lo que el asistente ya entendió del viaje."""
        parts = []
        if ctx.get("presupuesto_cop"):
            parts.append(f"{format_cop(ctx['presupuesto_cop'])} COP")
        if ctx.get("dias"):
            parts.append(f"{ctx['dias']} días")
        if ctx.get("destino") or ctx.get("region") or ctx.get("departamento"):
            parts.append(ctx.get("destino") or ctx.get("region") or ctx.get("departamento"))
        if ctx.get("estilos"):
            parts.append(", ".join(ctx["estilos"]))
        if ctx.get("acompanantes"):
            parts.append(f"en {ctx['acompanantes']}" if ctx["acompanantes"] in {"pareja", "familia"} else f"con {ctx['acompanantes']}" if ctx["acompanantes"] == "amigos" else "solo")
        return " · ".join(parts)

    def _clarify(self, analysis: dict[str, Any], ctx: dict[str, Any], intro: str) -> tuple[str, list, list[str]]:
        """Respuesta de aclaración con máximo 2 preguntas y chips de ejemplo."""
        summary = self._profile_summary(ctx)
        known = f" Hasta ahora tengo: {summary}." if summary else ""
        questions = " ".join(analysis["clarification_questions"])
        suggestions = []
        if "presupuesto" in analysis["missing"] or "dias" in analysis["missing"]:
            suggestions = ["Tengo $1.000.000 para 4 días", "800 mil para un fin de semana", "2 millones para una semana"]
        if "destino" in analysis["missing"]:
            suggestions = ["En Cartagena", "En Salento", "En Villa de Leyva"]
        return f"{intro}{known} {questions}".strip(), [], suggestions

    # ------------------------------ Intención A ------------------------------
    def _handle_exploration(self, analysis: dict[str, Any], ctx: dict[str, Any], message: str):
        """Exploración: Top 5 destinos dentro del presupuesto."""
        if analysis["needs_clarification"]:
            return self._clarify(analysis, ctx, "¡Qué buen plan! Te ayudo a encontrar el destino ideal en Colombia.")
        result = self.recommender.recommend(ctx, message=message, top_k=5)
        if not result["items"]:
            return (f"Con {format_cop(ctx['presupuesto_cop'])} COP para {ctx['dias']} días no encontré destinos que "
                    f"quepan en tu presupuesto. El más económico de esa búsqueda requiere unos "
                    f"{format_cop(result['min_budget_needed'])} COP. ¿Quieres ajustar el presupuesto o los días?",
                    [], ["Subir el presupuesto a " + format_cop(result["min_budget_needed"]), "Mejor un fin de semana"])
        cards = [self._destination_card(item, ctx) for item in result["items"]]
        note = " No había opciones en esa zona con tu presupuesto, así que amplié la búsqueda a todo el país." if result["geo_fallback"] else ""
        top = result["items"][0]["nombre"]
        count = "este es el destino" if len(cards) == 1 else f"estos son los {len(cards)} destinos"
        reply = (f"Listo, con tu perfil ({self._profile_summary(ctx)}) {count} con mejor match "
                 f"según el modelo. Todos caben en tu presupuesto.{note} Mi favorito es {top}.")
        return reply, cards, [f"Hoteles en {top}", f"¿Qué hacer en {top}?", "Algo más económico"]

    # ------------------------------ Intención B ------------------------------
    def _handle_specific(self, analysis: dict[str, Any], ctx: dict[str, Any]):
        """Búsqueda específica: información del destino y verificación presupuestal."""
        row = self.destinos[self.destinos["nombre"] == ctx["destino"]].iloc[0]
        acts = row["actividades"].split("|")
        info = (f"{row['nombre']} ({row['departamento']}) tiene clima {row['clima']}. {row['descripcion']} "
                f"Imperdibles: {', '.join(acts[:3])}. La mejor temporada es {row['mejor_temporada']}.")
        if analysis["needs_clarification"]:
            text, _, suggestions = self._clarify(analysis, ctx, info + " Para armarte el plan con costos:")
            return text, [], suggestions
        days, budget = int(ctx["dias"]), int(ctx["presupuesto_cop"])
        total = int(row["costo_diario_cop"]) * days
        similar = self.recommender.similar_to(row["nombre"], ctx, top_k=2)["items"]
        cards = []
        if total <= budget:  # RN-01
            scored = self.recommender.recommend(ctx, message=" ".join(ctx.get("estilos") or []), top_k=1,
                                                only=row["nombre"])["items"]
            cards += [self._destination_card(i, ctx) for i in scored]
            reply = (f"{info} Con {format_cop(budget)} COP te alcanza: {days} días cuestan cerca de {format_cop(total)} "
                     f"por persona. Si quieres comparar, te dejo opciones parecidas.")
        else:
            reply = (f"{info} Ojo: {days} días allí cuestan cerca de {format_cop(total)} COP por persona y superan tu "
                     f"presupuesto de {format_cop(budget)}. Te muestro destinos parecidos que sí te alcanzan.")
        cards += [self._destination_card(i, ctx) for i in similar]
        return reply, cards, [f"Hoteles en {row['nombre']}", "Otro destino parecido", "Cambiar presupuesto"]

    # ------------------------------ Intención C ------------------------------
    def _handle_hotels(self, analysis: dict[str, Any], ctx: dict[str, Any], message: str):
        """Plan cerrado: Top 5 hoteles por sentimiento + scoring ponderado."""
        place = ctx.get("destino") or ctx.get("departamento")
        if analysis["needs_clarification"]:
            intro = f"¡De una! Busco dónde quedarte en {place}." if place else "¡De una! Te ayudo con el hospedaje."
            return self._clarify(analysis, ctx, intro)
        result = self.ranker.rank(ctx, message=message, top_k=5)
        nights = int(ctx.get("noches") or max(int(ctx["dias"]) - 1, 1))
        if result.get("no_hotels"):
            return (f"Todavía no tengo hoteles registrados en {place}. ¿Te muestro hoteles en un destino cercano?",
                    [], ["Hoteles en Cartagena", "Hoteles en Medellín", "Hoteles en Bogotá"])
        if not result["items"]:
            return (f"Con {format_cop(ctx['presupuesto_cop'])} COP para {nights} noches no hay hoteles en {place} dentro "
                    f"del presupuesto. El más económico cuesta {format_cop(result['min_budget_needed'])} COP en total. "
                    f"¿Ajustamos noches o presupuesto?", [], ["Solo 1 noche", "Subir presupuesto"])
        cards = [self._hotel_card(item, ctx) for item in result["items"]]
        count = "Este es el mejor hospedaje" if len(cards) == 1 else f"Estos son los {len(cards)} mejores hospedajes"
        reply = (f"{count} en {place} para {nights} noches con "
                 f"{format_cop(ctx['presupuesto_cop'])} COP. Los ordené combinando ubicación, calidad-precio, "
                 f"servicio, limpieza y el sentimiento de las reseñas.")
        return reply, cards, [f"¿Qué hacer en {place}?", "Algo más económico", "Ver otro destino"]

    # ------------------------------ Tarjetas ------------------------------
    @staticmethod
    def _destination_card(item: dict[str, Any], ctx: dict[str, Any]) -> dict[str, Any]:
        """Convierte una recomendación de destino en ``RecommendationCard``."""
        budget = int(ctx["presupuesto_cop"])
        return {
            "id": item["id"], "type": "destino", "title": item["nombre"],
            "subtitle": f"{item['departamento']} · {item['region']}", "image_url": item["imagen_url"],
            "ml_score": max(0.0, min(100.0, item["ml_score"])), "estimated_cost_cop": item["costo_total_cop"],
            "budget_cop": budget, "remaining_cop": budget - item["costo_total_cop"],
            "cost_breakdown": [
                {"label": "Costo diario por persona", "value_cop": item["costo_diario_cop"]},
                {"label": f"Total {item['dias']} días", "value_cop": item["costo_total_cop"]},
                {"label": "Te sobra", "value_cop": budget - item["costo_total_cop"]},
            ],
            "tags": item["estilo_tags"], "clima": item["clima"], "justification": item["justificacion"],
            "metrics": {"similitud": round(min(item["similitud_relativa"], 1.0) * 100, 1),
                        "afinidad_cluster": round(item["afinidad_cluster"] * 100, 1)},
            "actividades": item["actividades"][:4], "mejor_temporada": item["mejor_temporada"],
            "cluster": item["cluster"],
        }

    @staticmethod
    def _hotel_card(item: dict[str, Any], ctx: dict[str, Any]) -> dict[str, Any]:
        """Convierte un hotel rankeado en ``RecommendationCard``."""
        budget = int(ctx["presupuesto_cop"])
        return {
            "id": item["id"], "type": "hotel", "title": item["nombre"],
            "subtitle": f"{item['destino']} · {item['departamento']}", "image_url": item["imagen_url"],
            "ml_score": max(0.0, min(100.0, item["ml_score"])), "estimated_cost_cop": item["costo_total_cop"],
            "budget_cop": budget, "remaining_cop": budget - item["costo_total_cop"],
            "cost_breakdown": [
                {"label": "Precio por noche", "value_cop": item["precio_noche_cop"]},
                {"label": f"Total {item['noches']} noches", "value_cop": item["costo_total_cop"]},
                {"label": "Te sobra", "value_cop": budget - item["costo_total_cop"]},
            ],
            "tags": item["tags"], "justification": item["justificacion"],
            "metrics": {**item["metricas"], "sentimiento": round(item["sentimiento"] * 10, 1)},
            "highlight_review": item["resena_destacada"],
        }
