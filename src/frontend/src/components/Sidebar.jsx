import { useMemo, useState } from "react";
import { CalendarDays, Compass, MapPin, MessageSquare, Palmtree, Plus, Search, Trash2, Users, Wallet, X } from "lucide-react";
import { formatCOP, relativeTime } from "../utils/format";

const INTENT_NAMES = {
  INTENCION_A: "Exploración",
  INTENCION_B: "Búsqueda específica",
  INTENCION_C: "Plan cerrado / Hospedaje",
};

function ProfileRow({ icon: Icon, label, value }) {
  const filled = Boolean(value);
  return (
    <div className="flex items-center gap-3">
      <span
        className={`flex h-8 w-8 flex-none items-center justify-center rounded-xl transition ${
          filled ? "bg-selva-600 text-white shadow-md" : "bg-selva-100/70 text-selva-500 dark:bg-selva-950 dark:text-selva-600"
        }`}
      >
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-tinta-700/60 dark:text-selva-100/50">{label}</p>
        <p className={`truncate text-sm font-semibold ${filled ? "text-tinta-900 dark:text-white" : "text-tinta-700/40 dark:text-selva-100/30"}`}>
          {value || "Por detectar"}
        </p>
      </div>
    </div>
  );
}

export function TravelerProfile({ context }) {
  const ctx = context || {};
  const place = ctx.destino || ctx.region || ctx.departamento;
  const fields = [ctx.presupuesto_cop, ctx.dias, place, ctx.estilos?.length, ctx.acompanantes];
  const progress = Math.round((fields.filter(Boolean).length / fields.length) * 100);
  const duration = ctx.dias ? `${ctx.dias} días${ctx.noches ? ` · ${ctx.noches} noches` : ""}` : null;

  return (
    <section className="rounded-3xl bg-gradient-to-br from-white/80 to-selva-50/80 p-4 ring-1 ring-selva-100 dark:from-tinta-800/80 dark:to-selva-950/60 dark:ring-white/5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-display text-base font-semibold text-selva-900 dark:text-selva-50">Perfil del viajero</h2>
        <span className="rounded-full bg-selva-600/10 px-2 py-0.5 text-[11px] font-bold text-selva-700 dark:text-selva-300">{progress}%</span>
      </div>
      <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-selva-100 dark:bg-selva-950">
        <div className="h-full rounded-full bg-gradient-to-r from-selva-500 to-caribe-400 transition-[width] duration-700" style={{ width: `${progress}%` }} />
      </div>
      <div className="space-y-3">
        <ProfileRow icon={Wallet} label="Presupuesto" value={ctx.presupuesto_cop ? `${formatCOP(ctx.presupuesto_cop)} COP` : null} />
        <ProfileRow icon={CalendarDays} label="Duración" value={duration} />
        <ProfileRow icon={MapPin} label="Destino" value={place} />
        <ProfileRow icon={Palmtree} label="Estilo" value={ctx.estilos?.length ? ctx.estilos.join(", ") : null} />
        <ProfileRow icon={Users} label="Acompañantes" value={ctx.acompanantes} />
      </div>
      {ctx.ultima_intencion && (
        <p className="mt-4 flex items-center gap-1.5 rounded-xl bg-caribe-50 px-3 py-2 text-xs font-medium text-caribe-800 dark:bg-caribe-950/50 dark:text-caribe-200">
          <Compass className="h-3.5 w-3.5" /> Intención: {INTENT_NAMES[ctx.ultima_intencion]}
        </p>
      )}
    </section>
  );
}

export default function Sidebar({ chats, activeChatId, activeContext, onSelectChat, onNewChat, onDeleteChat, isOpen, onClose }) {
  const [query, setQuery] = useState("");
  const filteredChats = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const sorted = [...chats].sort((a, b) => b.updatedAt - a.updatedAt);
    if (!needle) return sorted;
    return sorted.filter(
      (chat) => chat.title.toLowerCase().includes(needle) || chat.messages.some((m) => m.text?.toLowerCase().includes(needle))
    );
  }, [chats, query]);

  return (
    <>
      <div
        className={`fixed inset-0 z-30 bg-tinta-900/40 backdrop-blur-sm transition lg:hidden ${isOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={`glass-strong fixed inset-y-0 left-0 z-40 flex w-[19rem] flex-col gap-4 rounded-r-3xl p-4 transition-transform duration-300 lg:static lg:z-auto lg:m-3 lg:translate-x-0 lg:rounded-3xl ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-label="Historial de viajes y perfil"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-selva-600 to-caribe-600 shadow-lg">
              <Compass className="h-5 w-5 text-arena-100" />
            </div>
            <div>
              <p className="font-display text-lg font-semibold leading-none text-selva-900 dark:text-white">ViajaIA</p>
              <p className="text-[11px] font-medium text-selva-700/70 dark:text-selva-200/60">Turismo inteligente · Colombia</p>
            </div>
          </div>
          <button type="button" className="icon-btn lg:hidden" onClick={onClose} aria-label="Cerrar panel">
            <X className="h-5 w-5" />
          </button>
        </div>

        <button
          type="button"
          onClick={onNewChat}
          className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-selva-700 to-selva-600 px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:shadow-glow hover:brightness-110"
        >
          <Plus className="h-4 w-4" /> Nuevo viaje
        </button>

        <label className="relative block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-selva-600/60" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar en mis viajes"
            className="w-full rounded-xl border border-selva-100 bg-white/70 py-2.5 pl-9 pr-3 text-sm placeholder:text-tinta-700/40 focus:border-selva-400 focus:outline-none dark:border-white/10 dark:bg-tinta-900/50 dark:placeholder:text-selva-100/30"
            aria-label="Buscar chats"
          />
        </label>

        <nav className="scroll-soft -mr-2 min-h-0 flex-1 space-y-1 overflow-y-auto pr-2">
          {filteredChats.length === 0 && <p className="px-2 py-4 text-center text-xs text-tinta-700/50 dark:text-selva-100/40">Sin resultados</p>}
          {filteredChats.map((chat) => (
            <div
              key={chat.id}
              className={`group flex items-center gap-2 rounded-xl px-3 py-2.5 transition ${
                chat.id === activeChatId ? "bg-selva-600/10 ring-1 ring-selva-300/60 dark:bg-selva-500/10 dark:ring-selva-600/40" : "hover:bg-selva-50 dark:hover:bg-white/5"
              }`}
            >
              <button type="button" onClick={() => onSelectChat(chat.id)} className="flex min-w-0 flex-1 items-center gap-2.5 text-left">
                <MessageSquare className="h-4 w-4 flex-none text-selva-600 dark:text-selva-400" />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-tinta-900 dark:text-selva-50">{chat.title}</span>
                  <span className="block text-[11px] text-tinta-700/50 dark:text-selva-100/40">{relativeTime(chat.updatedAt)}</span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => onDeleteChat(chat.id)}
                className="rounded-lg p-1 text-tinta-700/40 opacity-0 transition hover:bg-rose-50 hover:text-rose-600 group-hover:opacity-100 focus:opacity-100 dark:hover:bg-rose-950/40"
                aria-label={`Eliminar chat ${chat.title}`}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </nav>

        <TravelerProfile context={activeContext} />
      </aside>
    </>
  );
}
