const MOCK_DESTINATIONS = [
  {
    id: 1,
    type: "destino",
    title: "Salento y Valle de Cocora, Quindío",
    estimatedBudget: 680000,
    mlScore: 96,
    tags: ["Naturaleza", "Económico", "Descanso", "Montaña"],
    imageUrl: "https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=800&q=80",
    justification: "Alta similitud coseno (0.94) con tu perfil de descanso y naturaleza; el costo estimado para fin de semana se ajusta holgadamente a tu presupuesto."
  },
  {
    id: 2,
    type: "destino",
    title: "Guatapé y Peñol, Antioquia",
    estimatedBudget: 450000,
    mlScore: 93,
    tags: ["Naturaleza", "Económico", "Escapada Corta"],
    imageUrl: "https://images.unsplash.com/photo-1583531352515-8884af319dc1?auto=format&fit=crop&w=800&q=80",
    justification: "Agrupado en el clúster de escapadas de bajo costo y alta accesibilidad con actividades al aire libre y gastronomía local."
  },
  {
    id: 3,
    type: "destino",
    title: "Villa de Leyva, Boyacá",
    estimatedBudget: 750000,
    mlScore: 91,
    tags: ["Clima Frío", "Cultura", "Tranquilo"],
    imageUrl: "https://images.unsplash.com/photo-1568632234157-ce7aecd03d0d?auto=format&fit=crop&w=800&q=80",
    justification: "Ideal para clima frío y descanso cultural; cumple estrictamente con tu límite presupuestal incluyendo hospedaje boutique."
  }
];

const MOCK_HOTELS_CARTAGENA = [
  {
    id: 101,
    type: "hotel",
    title: "Hotel Boutique Casa San Agustín (Getsemaní)",
    estimatedBudget: 620000,
    mlScore: 97,
    tags: ["Top Reseñas", "Ubicación 9.8", "Calidad-Precio"],
    imageUrl: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80",
    justification: "Recomendado porque destaca en ubicación estratégica y relación calidad-precio según el análisis de sentimiento de 1.420 reseñas reales."
  },
  {
    id: 102,
    type: "hotel",
    title: "Hotel Bantú by Faranda Boutique",
    estimatedBudget: 540000,
    mlScore: 94,
    tags: ["Top Reseñas", "Limpieza 9.6", "Centro Histórico"],
    imageUrl: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=800&q=80",
    justification: "Scoring ponderado sobresaliente en limpieza y atención al huésped dentro del centro amurallado sin exceder tu presupuesto."
  },
  {
    id: 103,
    type: "hotel",
    title: "Oz Hotel Luxury Bocagrande",
    estimatedBudget: 410000,
    mlScore: 90,
    tags: ["Económico", "Cerca a Playa", "Buen Servicio"],
    imageUrl: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=800&q=80",
    justification: "Mejor opción relación costo-beneficio cerca de la zona de playa según el modelo de ponderación de opiniones."
  }
];

function extractBudgetFromText(text) {
  const clean = text.replace(/\./g, "").replace(/,/g, "");
  const match = clean.match(/(\d{5,9})/);
  return match ? parseInt(match[1], 10) : null;
}

export async function sendTravelMessage(userMessage, currentContext) {
  await new Promise((resolve) => setTimeout(resolve, 650));

  const lower = userMessage.toLowerCase();
  const detectedBudget = extractBudgetFromText(userMessage) || currentContext.budget;
  const hasDays = /(\d+\s*d[ií]as?|fin de semana|semana)/.test(lower) || currentContext.hasDays;
  const isCartagena = lower.includes("cartagena") || currentContext.destination === "Cartagena";
  const isCold = lower.includes("frío") || lower.includes("frio");

  const updatedContext = {
    budget: detectedBudget,
    hasDays: Boolean(hasDays),
    destination: isCartagena ? "Cartagena" : currentContext.destination || null,
  };

  // Flujo aclaratorio (RF-02): Si falta presupuesto o días
  if (!updatedContext.budget && !updatedContext.hasDays) {
    return {
      reply: isCold
        ? "¡Me encanta la idea de un destino de clima frío! Para darte recomendaciones exactas, cuéntame dos datos rápidos: ¿cuál es tu presupuesto aproximado en COP y cuántos días planeas viajar?"
        : "Con gusto te ayudo a planear tu viaje. Para filtrar las mejores opciones con nuestros modelos, dime: ¿qué presupuesto aproximado tienes (en COP) y por cuántos días viajarías?",
      cards: [],
      context: updatedContext,
      intent: "CLARIFICACION"
    };
  }

  if (!updatedContext.budget) {
    return {
      reply: "Ya tengo clara la duración de tu viaje. ¿Cuál es tu presupuesto máximo aproximado en pesos colombianos (COP) para ajustar las recomendaciones?",
      cards: [],
      context: updatedContext,
      intent: "CLARIFICACION"
    };
  }

  // Intención C: Plan cerrado / Hospedaje en Cartagena
  if (updatedContext.destination === "Cartagena" || lower.includes("hotel")) {
    const filteredHotels = MOCK_HOTELS_CARTAGENA.filter(
      (h) => h.estimatedBudget <= updatedContext.budget
    );

    if (filteredHotels.length === 0) {
      return {
        reply: `Analicé los hoteles en Cartagena, pero ninguno se ajusta estrictamente a $${updatedContext.budget.toLocaleString("es-CO")} COP. El mínimo disponible en nuestro catálogo parte desde $410.000 COP. ¿Te gustaría ajustar el presupuesto?`,
        cards: [],
        context: updatedContext,
        intent: "INTENCION_C_HOSPEDAJE"
      };
    }

    return {
      reply: `He analizado las reseñas reales de hoteles en Cartagena dentro de tu presupuesto de $${updatedContext.budget.toLocaleString("es-CO")} COP. Aquí tienes el Top recomendado según calidad de servicio, ubicación y relación calidad-precio:`,
      cards: filteredHotels,
      context: updatedContext,
      intent: "INTENCION_C_HOSPEDAJE"
    };
  }

  // Intención A / B: Exploración o búsqueda de destinos filtrada por presupuesto
  const filteredDestinations = MOCK_DESTINATIONS.filter(
    (d) => d.estimatedBudget <= updatedContext.budget
  );

  if (filteredDestinations.length === 0) {
    return {
      reply: `Busqué destinos acordes a tus preferencias, pero no encontré opciones por debajo de $${updatedContext.budget.toLocaleString("es-CO")} COP. Nuestro destino más económico inicia en $450.000 COP. ¿Deseas ampliar el monto?`,
      cards: [],
      context: updatedContext,
      intent: "INTENCION_A_EXPLORACION"
    };
  }

  return {
    reply: `Según tus preferencias y respetando estrictamente tu presupuesto máximo de $${updatedContext.budget.toLocaleString("es-CO")} COP, nuestro sistema híbrido de recomendación seleccionó estas opciones ideales para ti:`,
    cards: filteredDestinations,
    context: updatedContext,
    intent: "INTENCION_A_EXPLORACION"
  };
}