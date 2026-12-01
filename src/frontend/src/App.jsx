import { useState, useEffect, useRef } from "react";
import { Send, Bot, User, Sparkles } from "lucide-react";
import Sidebar from "./components/Sidebar";
import RecommendationCard from "./components/RecommendationCard";
import VoiceControls from "./components/VoiceControls";
import { sendTravelMessage } from "./services/travelApi";

const QUICK_CHIPS = [
  "Tengo $800.000 COP para un fin de semana de descanso",
  "Ya voy a Cartagena, recomiéndame los mejores hoteles con presupuesto de $700.000 COP",
  "Quiero viajar a un lugar frío",
];

const INITIAL_MESSAGE = {
  id: "welcome",
  sender: "bot",
  text: "¡Hola! Soy ViajaIA, tu asesor turístico inteligente. Cuéntame qué tipo de viaje buscas, tu presupuesto o destino favorito (puedes escribirme o usar el micrófono).",
  cards: [],
};

function createNewSession() {
  return {
    id: Date.now().toString(),
    title: "Nueva consulta de viaje",
    messages: [INITIAL_MESSAGE],
    context: { budget: null, hasDays: false, destination: null },
  };
}

export default function App() {
  const [conversations, setConversations] = useState(() => {
    const saved = localStorage.getItem("viajaia_chats");
    return saved ? JSON.parse(saved) : [createNewSession()];
  });
  const [activeId, setActiveId] = useState(() => conversations[0].id);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [handsFreeEnabled, setHandsFreeEnabled] = useState(false);
  const messagesEndRef = useRef(null);

  const activeChat =
    conversations.find((c) => c.id === activeId) || conversations[0];

  useEffect(() => {
    localStorage.setItem("viajaia_chats", JSON.stringify(conversations));
  }, [conversations]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeChat.messages, isLoading]);

  const speakText = (text) => {
    if (!handsFreeEnabled || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "es-CO";
    window.speechSynthesis.speak(utterance);
  };

  const handleSendMessage = async (textToSend) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isLoading) return;

    const userMsg = {
      id: Date.now().toString(),
      sender: "user",
      text: trimmed,
      cards: [],
    };

    setConversations((prev) =>
      prev.map((chat) => {
        if (chat.id !== activeChat.id) return chat;
        const isFirstUserMsg = chat.messages.length === 1;
        return {
          ...chat,
          title: isFirstUserMsg ? trimmed.slice(0, 34) + "..." : chat.title,
          messages: [...chat.messages, userMsg],
        };
      })
    );

    setInputText("");
    setIsLoading(true);

    try {
      const response = await sendTravelMessage(trimmed, activeChat.context);

      const botMsg = {
        id: (Date.now() + 1).toString(),
        sender: "bot",
        text: response.reply,
        cards: response.cards || [],
      };

      setConversations((prev) =>
        prev.map((chat) =>
          chat.id === activeChat.id
            ? {
                ...chat,
                context: response.context,
                messages: [...chat.messages, botMsg],
              }
            : chat
        )
      );

      speakText(response.reply);
    } catch {
      const errorMsg = {
        id: (Date.now() + 1).toString(),
        sender: "bot",
        text: "Ocurrió un inconveniente al procesar tu consulta. Por favor, intenta nuevamente.",
        cards: [],
      };
      setConversations((prev) =>
        prev.map((chat) =>
          chat.id === activeChat.id
            ? { ...chat, messages: [...chat.messages, errorMsg] }
            : chat
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewConversation = () => {
    const fresh = createNewSession();
    setConversations((prev) => [fresh, ...prev]);
    setActiveId(fresh.id);
  };

  const handleClearHistory = () => {
    const fresh = createNewSession();
    setConversations([fresh]);
    setActiveId(fresh.id);
    localStorage.removeItem("viajaia_chats");
  };

  return (
    <div className="flex h-screen bg-slate-50 text-slate-800 overflow-hidden">
      <Sidebar
        conversations={conversations}
        activeId={activeChat.id}
        onSelectConversation={setActiveId}
        onNewConversation={handleNewConversation}
        onClearHistory={handleClearHistory}
      />

      <main className="flex-1 flex flex-col h-full">
        {/* Header superior */}
        <header className="h-14 bg-white border-b border-slate-200 px-6 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-sky-600" />
            <span className="font-semibold text-sm text-slate-700">
              Motor de Recomendación Híbrido + NLP en Español
            </span>
          </div>
          <span className="text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-full font-medium">
            Modo Vista Previa Local
          </span>
        </header>

        {/* Área de mensajes */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 space-y-6">
          {activeChat.messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${
                msg.sender === "user" ? "items-end" : "items-start"
              }`}
            >
              <div
                className={`flex items-start gap-3 max-w-3xl ${
                  msg.sender === "user" ? "flex-row-reverse" : ""
                }`}
              >
                <div
                  className={`p-2 rounded-xl shrink-0 ${
                    msg.sender === "user"
                      ? "bg-sky-600 text-white"
                      : "bg-slate-800 text-white"
                  }`}
                >
                  {msg.sender === "user" ? (
                    <User className="w-4 h-4" />
                  ) : (
                    <Bot className="w-4 h-4" />
                  )}
                </div>

                <div
                  className={`px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
                    msg.sender === "user"
                      ? "bg-sky-600 text-white rounded-tr-none"
                      : "bg-white border border-slate-200 text-slate-700 rounded-tl-none"
                  }`}
                >
                  {msg.text}
                </div>
              </div>

              {/* Tarjetas enriquecidas */}
              {msg.cards && msg.cards.length > 0 && (
                <div className="mt-4 w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pl-0 sm:pl-11">
                  {msg.cards.map((card) => (
                    <RecommendationCard key={card.id} item={card} />
                  ))}
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-3 text-sm text-slate-500">
              <div className="p-2 rounded-xl bg-slate-800 text-white">
                <Bot className="w-4 h-4" />
              </div>
              <span className="animate-pulse">
                Analizando intenciones y calculando recomendaciones...
              </span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Chips rápidos y barra de entrada */}
        <div className="bg-white border-t border-slate-200 px-4 sm:px-8 py-4 shrink-0">
          <div className="max-w-4xl mx-auto space-y-3">
            <div className="flex flex-wrap gap-2">
              {QUICK_CHIPS.map((chip, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => handleSendMessage(chip)}
                  disabled={isLoading}
                  className="text-xs bg-slate-100 hover:bg-sky-50 hover:text-sky-700 hover:border-sky-200 border border-slate-200 text-slate-600 px-3 py-1.5 rounded-full transition-colors"
                >
                  {chip}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage(inputText);
              }}
              className="flex items-center gap-2 bg-slate-50 border border-slate-300 rounded-2xl px-3 py-2 focus-within:border-sky-500 focus-within:ring-2 focus-within:ring-sky-100"
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Ej: Tengo $800.000 COP para un fin de semana de descanso..."
                className="flex-1 bg-transparent text-sm text-slate-800 placeholder-slate-400 focus:outline-none px-2"
              />

              <VoiceControls
                onTranscriptResult={(text) => setInputText(text)}
                handsFreeEnabled={handsFreeEnabled}
                onToggleHandsFree={() => setHandsFreeEnabled((prev) => !prev)}
                disabled={isLoading}
              />

              <button
                type="submit"
                disabled={!inputText.trim() || isLoading}
                aria-label="Enviar mensaje"
                className="bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 text-white p-2.5 rounded-xl transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
