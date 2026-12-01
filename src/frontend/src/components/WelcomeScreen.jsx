import { BedDouble, Compass, Mountain, Mic, Sparkles, Waves } from "lucide-react";

export const SUGGESTION_CHIPS = [
  { icon: Mountain, text: "Tengo $900.000 COP para un fin de semana de naturaleza en el Eje Cafetero" },
  { icon: BedDouble, text: "Ya voy a Cartagena, recomiéndame los mejores hoteles con $1.200.000 COP" },
  { icon: Compass, text: "Quiero viajar a un lugar frío en Boyacá" },
  { icon: Waves, text: "Tengo 2 millones para 5 días de playa con mi pareja" },
];

const HIGHLIGHTS = [
  { value: "100", label: "destinos en 28 departamentos" },
  { value: "201", label: "hoteles y eco-lodges" },
  { value: "COP", label: "presupuesto siempre respetado" },
];

export default function WelcomeScreen({ onPick }) {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-center px-2 py-8 text-center animate-fade-up sm:py-14">
      <span className="mb-5 inline-flex items-center gap-1.5 rounded-full bg-white/70 px-3 py-1 text-xs font-semibold text-selva-700 ring-1 ring-selva-200 dark:bg-tinta-800/70 dark:text-selva-200 dark:ring-selva-800">
        <Sparkles className="h-3.5 w-3.5" /> Recomendaciones con Machine Learning real
      </span>
      <h1 className="font-display text-4xl font-semibold leading-tight text-selva-950 dark:text-white sm:text-5xl">
        ¿A qué rincón de <span className="bg-gradient-to-r from-selva-600 via-caribe-600 to-arena-500 bg-clip-text text-transparent">Colombia</span> te vas?
      </h1>
      <p className="mt-4 max-w-xl text-base text-tinta-700/80 dark:text-selva-100/70">
        Cuéntame tu presupuesto, los días y lo que te gusta. Escríbelo o díctalo con <Mic className="inline h-4 w-4" /> y te
        recomiendo destinos y hoteles que caben en tu bolsillo.
      </p>

      <div className="mt-8 grid w-full gap-3 sm:grid-cols-2">
        {SUGGESTION_CHIPS.map(({ icon: Icon, text }) => (
          <button
            key={text}
            type="button"
            onClick={() => onPick(text)}
            className="glass group flex items-start gap-3 rounded-2xl p-4 text-left text-sm font-medium text-tinta-900 transition hover:-translate-y-0.5 hover:shadow-card dark:text-selva-50"
          >
            <span className="flex h-9 w-9 flex-none items-center justify-center rounded-xl bg-selva-600/10 text-selva-700 transition group-hover:bg-selva-600 group-hover:text-white dark:text-selva-300">
              <Icon className="h-4 w-4" />
            </span>
            {text}
          </button>
        ))}
      </div>

      <dl className="mt-10 grid w-full grid-cols-3 gap-3">
        {HIGHLIGHTS.map((item) => (
          <div key={item.label} className="rounded-2xl bg-white/50 px-3 py-4 ring-1 ring-white/70 dark:bg-tinta-800/50 dark:ring-white/5">
            <dt className="font-display text-2xl font-semibold text-selva-700 dark:text-selva-300">{item.value}</dt>
            <dd className="mt-1 text-[11px] leading-tight text-tinta-700/70 dark:text-selva-100/60">{item.label}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
