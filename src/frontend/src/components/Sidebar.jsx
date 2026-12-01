import { PlusCircle, MessageSquare, Compass, Trash2 } from "lucide-react";

export default function Sidebar({
  conversations,
  activeId,
  onSelectConversation,
  onNewConversation,
  onClearHistory,
}) {
  return (
    <aside className="w-72 bg-slate-900 text-slate-100 flex flex-col border-r border-slate-800 shrink-0">
      <div className="p-4 border-b border-slate-800 flex items-center gap-2.5">
        <div className="p-2 bg-sky-600 rounded-xl">
          <Compass className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="font-bold text-lg tracking-tight">ViajaIA</h1>
          <p className="text-xs text-slate-400">Asesor Turístico Multimodal</p>
        </div>
      </div>

      <div className="p-3">
        <button
          onClick={onNewConversation}
          className="w-full flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-500 text-white font-medium py-2.5 px-4 rounded-xl transition-colors text-sm"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Nuevo viaje</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 space-y-1">
        <p className="px-2 py-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Historial de consultas
        </p>
        {conversations.map((chat) => (
          <button
            key={chat.id}
            onClick={() => onSelectConversation(chat.id)}
            className={`w-full text-left px-3 py-2.5 rounded-xl text-sm flex items-center gap-2.5 transition-colors ${
              chat.id === activeId
                ? "bg-slate-800 text-white font-medium"
                : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
            }`}
          >
            <MessageSquare className="w-4 h-4 shrink-0 text-sky-400" />
            <span className="truncate">{chat.title}</span>
          </button>
        ))}
      </div>

      <div className="p-3 border-t border-slate-800">
        <button
          onClick={onClearHistory}
          className="w-full flex items-center justify-center gap-2 text-xs text-slate-400 hover:text-rose-400 py-2 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Limpiar historial</span>
        </button>
      </div>
    </aside>
  );
}