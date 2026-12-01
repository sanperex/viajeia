import { AlertTriangle, Brain, Compass, RefreshCw, Volume2 } from "lucide-react";
import RecommendationCard from "./RecommendationCard";
import { speakText } from "./VoiceControls";

export function ThinkingIndicator() {
  return (
    <div className="flex gap-3 animate-fade-up" role="status" aria-live="polite">
      <div className="flex h-9 w-9 flex-none items-center justify-center rounded-2xl bg-gradient-to-br from-selva-600 to-caribe-600 shadow-md">
        <Compass className="h-4 w-4 animate-spin text-arena-100 [animation-duration:2.5s]" />
      </div>
      <div className="w-full max-w-3xl space-y-3">
        <div className="glass inline-flex items-center gap-2 rounded-2xl rounded-tl-md px-4 py-3 text-sm text-selva-800 dark:text-selva-100">
          <Brain className="h-4 w-4 text-selva-600" />
          Analizando tu intención y buscando en 100 destinos
          <span className="flex gap-1">
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-1.5 w-1.5 rounded-full bg-selva-500 animate-bounce-dot" style={{ animationDelay: `${i * 0.15}s` }} />
            ))}
          </span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="overflow-hidden rounded-3xl bg-white/60 ring-1 ring-white/70 dark:bg-tinta-800/60 dark:ring-white/5">
              <div className="skeleton h-36 rounded-none" />
              <div className="space-y-2 p-4">
                <div className="skeleton h-4 w-2/3" />
                <div className="skeleton h-3 w-1/2" />
                <div className="skeleton h-12 w-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ChatMessage({ message, onSuggestion, onRetry, isLast }) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end animate-fade-up">
        <p className="max-w-[85%] whitespace-pre-wrap rounded-3xl rounded-br-md bg-gradient-to-br from-selva-700 to-selva-600 px-4 py-3 text-sm leading-relaxed text-white shadow-lg sm:max-w-xl">
          {message.text}
        </p>
      </div>
    );
  }

  const isError = message.role === "error";
  return (
    <div className="flex gap-3 animate-fade-up">
      <div
        className={`flex h-9 w-9 flex-none items-center justify-center rounded-2xl shadow-md ${
          isError ? "bg-rose-500" : "bg-gradient-to-br from-selva-600 to-caribe-600"
        }`}
      >
        {isError ? <AlertTriangle className="h-4 w-4 text-white" /> : <Compass className="h-4 w-4 text-arena-100" />}
      </div>
      <div className="min-w-0 flex-1 space-y-3">
        <div
          className={`max-w-3xl rounded-3xl rounded-tl-md px-4 py-3 text-sm leading-relaxed ${
            isError
              ? "border border-rose-200 bg-rose-50/90 text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-100"
              : "glass text-tinta-900 dark:text-selva-50"
          }`}
        >
          <p className="whitespace-pre-wrap">{message.text}</p>
          {message.meta && (
            <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-selva-100/80 pt-2 text-[11px] text-tinta-700/60 dark:border-white/5 dark:text-selva-100/50">
              <span className="rounded-full bg-selva-600/10 px-2 py-0.5 font-semibold text-selva-700 dark:text-selva-300">
                {message.meta.intentLabel}
              </span>
              <span>Confianza {Math.round(message.meta.confidence * 100)}%</span>
              <button
                type="button"
                onClick={() => speakText(message.text)}
                className="ml-auto inline-flex items-center gap-1 rounded-full px-2 py-0.5 hover:bg-selva-50 hover:text-selva-700 dark:hover:bg-white/5"
                aria-label="Escuchar respuesta"
              >
                <Volume2 className="h-3 w-3" /> Escuchar
              </button>
            </div>
          )}
          {isError && onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Reintentar
            </button>
          )}
        </div>

        {message.cards?.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {message.cards.map((card, index) => (
              <RecommendationCard key={`${card.type}-${card.id}`} card={card} index={index} onAction={onSuggestion} />
            ))}
          </div>
        )}

        {isLast && message.suggestions?.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {message.suggestions.map((suggestion) => (
              <button key={suggestion} type="button" className="chip text-xs" onClick={() => onSuggestion(suggestion)}>
                {suggestion}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
