import { useState } from "react";
import { BedDouble, ChevronDown, Compass, MapPin, Quote, Sparkles, ThermometerSun, CalendarDays } from "lucide-react";
import { formatCOP } from "../utils/format";

const METRIC_LABELS = {
  "ubicación": "Ubicación",
  "calidad-precio": "Calidad-precio",
  servicio: "Servicio",
  limpieza: "Limpieza",
  sentimiento: "Sentimiento reseñas",
  similitud: "Similitud con tu perfil",
  afinidad_cluster: "Afinidad de clúster",
};

function scoreTone(score) {
  if (score >= 85) return "from-selva-500 to-caribe-500";
  if (score >= 70) return "from-selva-600 to-selva-400";
  return "from-arena-500 to-arena-400";
}

function MetricBar({ label, value, max }) {
  const percent = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div>
      <div className="mb-1 flex justify-between text-[11px] font-medium text-tinta-700/80 dark:text-selva-100/70">
        <span>{label}</span>
        <span className="tabular-nums">{max === 10 ? `${value.toFixed(1)}/10` : `${Math.round(value)}%`}</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-selva-100 dark:bg-selva-950">
        <div
          className="h-full rounded-full bg-gradient-to-r from-selva-500 to-caribe-400 transition-[width] duration-700"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

export default function RecommendationCard({ card, index = 0, onAction }) {
  const [imageFailed, setImageFailed] = useState(false);
  const [showWhy, setShowWhy] = useState(index === 0);
  const isHotel = card.type === "hotel";
  const metricMax = isHotel ? 10 : 100;
  const budgetUsed = card.budget_cop ? Math.min(100, (card.estimated_cost_cop / card.budget_cop) * 100) : 0;

  return (
    <article
      className="group flex w-full flex-col overflow-hidden rounded-3xl border border-white/70 bg-white/90 shadow-card backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:shadow-2xl dark:border-white/10 dark:bg-tinta-800/90 animate-fade-up"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      {/* Foto */}
      <div className="relative h-44 overflow-hidden">
        {imageFailed ? (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-selva-700 via-caribe-700 to-arena-600">
            {isHotel ? <BedDouble className="h-10 w-10 text-white/80" /> : <Compass className="h-10 w-10 text-white/80" />}
          </div>
        ) : (
          <img
            src={card.image_url}
            alt={card.title}
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
        <span
          className={`absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-gradient-to-r ${scoreTone(card.ml_score)} px-3 py-1 text-xs font-bold text-white shadow-lg`}
        >
          <Sparkles className="h-3.5 w-3.5" /> Match ML {Math.round(card.ml_score)}%
        </span>
        <span className="absolute right-3 top-3 rounded-full bg-black/40 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-white backdrop-blur">
          {isHotel ? "Hotel" : "Destino"}
        </span>
        <div className="absolute bottom-3 left-4 right-4">
          <h3 className="font-display text-xl font-semibold leading-tight text-white drop-shadow">{card.title}</h3>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-white/85">
            <MapPin className="h-3.5 w-3.5" /> {card.subtitle}
          </p>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-4">
        {/* Presupuesto */}
        <div className="rounded-2xl bg-arena-50 p-3 ring-1 ring-arena-200/70 dark:bg-tinta-700/60 dark:ring-white/5">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-arena-700 dark:text-arena-300">Costo estimado</p>
              <p className="text-lg font-bold tabular-nums text-tinta-900 dark:text-white">{formatCOP(card.estimated_cost_cop)}</p>
            </div>
            <p className="text-right text-[11px] text-tinta-700/70 dark:text-selva-100/60">
              de {formatCOP(card.budget_cop)}
              <br />
              <span className="font-semibold text-selva-700 dark:text-selva-300">sobran {formatCOP(card.remaining_cop)}</span>
            </p>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-arena-200/70 dark:bg-tinta-900">
            <div className="h-full rounded-full bg-gradient-to-r from-arena-500 to-selva-500" style={{ width: `${budgetUsed}%` }} />
          </div>
          <dl className="mt-2 space-y-0.5">
            {card.cost_breakdown.map((item) => (
              <div key={item.label} className="flex justify-between text-xs text-tinta-700/80 dark:text-selva-100/70">
                <dt>{item.label}</dt>
                <dd className="font-medium tabular-nums">{formatCOP(item.value_cop)}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Etiquetas */}
        <div className="flex flex-wrap gap-1.5">
          {card.clima && (
            <span className="inline-flex items-center gap-1 rounded-full bg-caribe-50 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-caribe-700 ring-1 ring-caribe-200 dark:bg-caribe-950/60 dark:text-caribe-200 dark:ring-caribe-800">
              <ThermometerSun className="h-3 w-3" /> {card.clima}
            </span>
          )}
          {card.tags.slice(0, 5).map((tag) => (
            <span key={tag} className="tag">{tag}</span>
          ))}
        </div>

        {/* Métricas */}
        {Object.keys(card.metrics || {}).length > 0 && (
          <div className="space-y-2">
            {Object.entries(card.metrics).map(([key, value]) => (
              <MetricBar key={key} label={METRIC_LABELS[key] || key} value={Number(value)} max={metricMax} />
            ))}
          </div>
        )}

        {card.highlight_review && (
          <blockquote className="flex gap-2 rounded-2xl bg-selva-50/70 p-3 text-xs italic text-selva-900 dark:bg-selva-950/50 dark:text-selva-100">
            <Quote className="h-4 w-4 flex-none text-selva-500" /> {card.highlight_review}
          </blockquote>
        )}

        {card.actividades?.length > 0 && (
          <ul className="space-y-1 text-xs text-tinta-700/90 dark:text-selva-100/80">
            {card.actividades.map((activity) => (
              <li key={activity} className="flex gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 flex-none rounded-full bg-arena-500" /> {activity}
              </li>
            ))}
          </ul>
        )}

        {/* Justificación del modelo */}
        <div className="mt-auto">
          <button
            type="button"
            onClick={() => setShowWhy((value) => !value)}
            className="flex w-full items-center justify-between rounded-xl px-1 py-1 text-xs font-semibold text-selva-700 hover:text-selva-900 dark:text-selva-300"
            aria-expanded={showWhy}
          >
            ¿Por qué este match?
            <ChevronDown className={`h-4 w-4 transition ${showWhy ? "rotate-180" : ""}`} />
          </button>
          {showWhy && (
            <p className="mt-1 rounded-xl bg-white/60 p-2.5 text-xs leading-relaxed text-tinta-700 ring-1 ring-selva-100 dark:bg-tinta-900/40 dark:text-selva-100/80 dark:ring-white/5">
              {card.justification}
              {card.cluster && <span className="mt-1 block text-[11px] text-selva-600 dark:text-selva-400">Clúster K-Means: {card.cluster}</span>}
              {card.mejor_temporada && (
                <span className="mt-1 flex items-center gap-1 text-[11px] text-arena-700 dark:text-arena-300">
                  <CalendarDays className="h-3 w-3" /> Mejor temporada: {card.mejor_temporada}
                </span>
              )}
            </p>
          )}
          {onAction && (
            <button
              type="button"
              onClick={() => onAction(isHotel ? `¿Qué hacer en ${card.subtitle.split(" · ")[0]}?` : `Hoteles en ${card.title}`)}
              className="mt-3 w-full rounded-xl bg-gradient-to-r from-selva-700 to-caribe-700 px-3 py-2 text-xs font-semibold text-white shadow-md transition hover:brightness-110"
            >
              {isHotel ? "Ver qué hacer en el destino" : "Ver hoteles aquí"}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
