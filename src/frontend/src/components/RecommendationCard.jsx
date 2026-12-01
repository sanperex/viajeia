import { Sparkles, Tag, DollarSign, CheckCircle2 } from "lucide-react";

export default function RecommendationCard({ item }) {
  const formattedPrice = new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(item.estimatedBudget);

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col">
      <div className="relative h-40 w-full bg-slate-100">
        <img
          src={item.imageUrl}
          alt={item.title}
          className="w-full h-full object-cover"
          loading="lazy"
        />
        <div className="absolute top-3 right-3 bg-emerald-600 text-white text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1 shadow">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Match ML: {item.mlScore}%</span>
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-bold text-slate-800 text-base leading-snug">
              {item.title}
            </h3>
          </div>

          <div className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-sky-700 bg-sky-50 px-2.5 py-1 rounded-lg">
            <DollarSign className="w-4 h-4" />
            <span>Estimado: {formattedPrice} COP</span>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {item.tags.map((tag, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1 text-xs font-medium bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md"
              >
                <Tag className="w-3 h-3 text-slate-500" />
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="pt-2.5 border-t border-slate-100 text-xs text-slate-600 flex items-start gap-1.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <p>{item.justification}</p>
        </div>
      </div>
    </div>
  );
}