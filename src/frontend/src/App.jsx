import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, Menu, Moon, SendHorizontal, Sun, Wifi, WifiOff } from "lucide-react";
import Sidebar from "./components/Sidebar";
import ChatMessage, { ThinkingIndicator } from "./components/ChatMessage";
import VoiceControls, { speakText, stopSpeaking } from "./components/VoiceControls";
import WelcomeScreen from "./components/WelcomeScreen";
import { BackendOfflineError, checkHealth, sendChatMessage } from "./services/travelApi";
import { createId, loadJSON, saveJSON } from "./utils/format";

const STORAGE_CHATS = "viajaia.chats.v2";
const STORAGE_ACTIVE = "viajaia.activeChat.v2";
const STORAGE_THEME = "viajaia.theme";
const STORAGE_HANDS_FREE = "viajaia.handsFree";
const NEW_CHAT_TITLE = "Nuevo viaje";

function createChat() {
  return { id: createId(), title: NEW_CHAT_TITLE, messages: [], context: {}, updatedAt: Date.now() };
}

function initialTheme() {
  const saved = loadJSON(STORAGE_THEME, null);
  if (saved) return saved;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

const STATUS_STYLES = {
  online: { label: "IA conectada", icon: Wifi, className: "bg-selva-600/10 text-selva-700 dark:text-selva-300" },
  degraded: { label: "Modelos sin cargar", icon: AlertTriangle, className: "bg-arena-200/60 text-arena-800 dark:text-arena-200" },
  offline: { label: "Backend apagado", icon: WifiOff, className: "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-200" },
  checking: { label: "Conectando…", icon: Wifi, className: "bg-white/60 text-tinta-700/70 dark:bg-white/5 dark:text-selva-100/60" },
};

export default function App() {
  const [chats, setChats] = useState(() => {
    const saved = loadJSON(STORAGE_CHATS, []);
    return Array.isArray(saved) && saved.length ? saved : [createChat()];
  });
  const [activeChatId, setActiveChatId] = useState(() => loadJSON(STORAGE_ACTIVE, null));
  const [theme, setTheme] = useState(initialTheme);
  const [handsFree, setHandsFree] = useState(() => loadJSON(STORAGE_HANDS_FREE, false));
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [backendStatus, setBackendStatus] = useState("checking");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notice, setNotice] = useState(null);
  const voiceRef = useRef(null);
  const scrollRef = useRef(null);
  const textareaRef = useRef(null);

  const activeChat = useMemo(() => chats.find((chat) => chat.id === activeChatId) || chats[0], [chats, activeChatId]);

  // ---------------- Persistencia y tema ----------------
  useEffect(() => saveJSON(STORAGE_CHATS, chats), [chats]);
  useEffect(() => saveJSON(STORAGE_ACTIVE, activeChat?.id), [activeChat?.id]);
  useEffect(() => saveJSON(STORAGE_HANDS_FREE, handsFree), [handsFree]);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    saveJSON(STORAGE_THEME, theme);
  }, [theme]);

  // ---------------- Estado del backend ----------------
  const refreshHealth = useCallback(async () => {
    try {
      const health = await checkHealth();
      setBackendStatus(health.status === "ok" ? "online" : "degraded");
    } catch {
      setBackendStatus("offline");
    }
  }, []);

  useEffect(() => {
    refreshHealth();
    const intervalId = setInterval(refreshHealth, 30000);
    return () => clearInterval(intervalId);
  }, [refreshHealth]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [activeChat?.messages.length, isLoading]);

  useEffect(() => {
    if (!notice) return undefined;
    const timeoutId = setTimeout(() => setNotice(null), 5000);
    return () => clearTimeout(timeoutId);
  }, [notice]);

  const updateChat = useCallback((chatId, updater) => {
    setChats((current) => current.map((chat) => (chat.id === chatId ? { ...updater(chat), updatedAt: Date.now() } : chat)));
  }, []);

  // ---------------- Envío de mensajes ----------------
  const sendMessage = useCallback(
    async (rawText, { isRetry = false } = {}) => {
      const text = rawText.trim();
      if (!text) {
        setNotice("Escribe o dicta una consulta de viaje antes de enviar.");
        return;
      }
      if (isLoading || !activeChat) return;
      const chatId = activeChat.id;
      stopSpeaking();
      setInput("");
      updateChat(chatId, (chat) => ({
        ...chat,
        title: chat.title === NEW_CHAT_TITLE ? text.slice(0, 48) : chat.title,
        messages: isRetry
          ? chat.messages.filter((m) => m.role !== "error")
          : [...chat.messages.filter((m) => m.role !== "error"), { id: createId(), role: "user", text }],
      }));
      setIsLoading(true);
      try {
        const response = await sendChatMessage(text, activeChat.context || {});
        setBackendStatus("online");
        updateChat(chatId, (chat) => ({
          ...chat,
          context: response.context,
          messages: [
            ...chat.messages,
            {
              id: createId(),
              role: "assistant",
              text: response.reply,
              cards: response.cards,
              suggestions: response.suggestions,
              meta: { intent: response.intent, intentLabel: response.intent_label, confidence: response.confidence },
            },
          ],
        }));
        if (handsFree) speakText(response.reply, { onEnd: () => voiceRef.current?.startListening() });
      } catch (error) {
        if (error instanceof BackendOfflineError) setBackendStatus("offline");
        updateChat(chatId, (chat) => ({
          ...chat,
          messages: [...chat.messages, { id: createId(), role: "error", text: error.message, retryText: text }],
        }));
      } finally {
        setIsLoading(false);
      }
    },
    [activeChat, handsFree, isLoading, updateChat]
  );

  const handleNewChat = () => {
    const existingEmpty = chats.find((chat) => chat.messages.length === 0);
    const chat = existingEmpty || createChat();
    if (!existingEmpty) setChats((current) => [chat, ...current]);
    setActiveChatId(chat.id);
    setSidebarOpen(false);
    stopSpeaking();
    textareaRef.current?.focus();
  };

  const handleDeleteChat = (chatId) => {
    setChats((current) => {
      const remaining = current.filter((chat) => chat.id !== chatId);
      return remaining.length ? remaining : [createChat()];
    });
    if (chatId === activeChat?.id) setActiveChatId(null);
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage(input);
    }
  };

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 160)}px`;
  }, [input]);

  const status = STATUS_STYLES[backendStatus];
  const StatusIcon = status.icon;
  const messages = activeChat?.messages || [];
  const lastError = messages[messages.length - 1]?.role === "error" ? messages[messages.length - 1] : null;

  return (
    <div className="flex h-full overflow-hidden">
      <Sidebar
        chats={chats}
        activeChatId={activeChat?.id}
        activeContext={activeChat?.context}
        onSelectChat={(id) => {
          setActiveChatId(id);
          setSidebarOpen(false);
        }}
        onNewChat={handleNewChat}
        onDeleteChat={handleDeleteChat}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="flex min-w-0 flex-1 flex-col">
        {/* Encabezado */}
        <header className="flex items-center gap-3 px-4 pb-2 pt-4 sm:px-6">
          <button type="button" className="icon-btn lg:hidden" onClick={() => setSidebarOpen(true)} aria-label="Abrir historial">
            <Menu className="h-5 w-5" />
          </button>
          <h2 className="min-w-0 flex-1 truncate font-display text-lg font-semibold text-selva-900 dark:text-white">
            {activeChat?.title || NEW_CHAT_TITLE}
          </h2>
          <button
            type="button"
            onClick={refreshHealth}
            className={`hidden items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold sm:inline-flex ${status.className}`}
            title="Verificar conexión con el backend"
          >
            <StatusIcon className="h-3.5 w-3.5" /> {status.label}
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setTheme((value) => (value === "dark" ? "light" : "dark"))}
            aria-label={theme === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
          >
            {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
        </header>

        {backendStatus === "offline" && (
          <div className="mx-4 mb-2 flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50/90 px-4 py-3 text-xs text-rose-800 sm:mx-6 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-200">
            <WifiOff className="mt-0.5 h-4 w-4 flex-none" />
            <p>
              El backend no responde. Enciéndelo desde la raíz del proyecto con{" "}
              <code className="rounded bg-rose-100 px-1.5 py-0.5 font-mono dark:bg-rose-900/60">uvicorn src.backend.main:app --port 8000</code>{" "}
              y vuelve a intentar.
            </p>
          </div>
        )}

        {/* Conversación */}
        <div ref={scrollRef} className="scroll-soft flex-1 overflow-y-auto px-4 sm:px-6">
          {messages.length === 0 ? (
            <WelcomeScreen onPick={(text) => sendMessage(text)} />
          ) : (
            <div className="mx-auto max-w-6xl space-y-6 py-4">
              {messages.map((message, index) => (
                <ChatMessage
                  key={message.id}
                  message={message}
                  isLast={index === messages.length - 1}
                  onSuggestion={(text) => sendMessage(text)}
                  onRetry={message === lastError ? () => sendMessage(message.retryText, { isRetry: true }) : undefined}
                />
              ))}
              {isLoading && <ThinkingIndicator />}
            </div>
          )}
        </div>

        {/* Barra de entrada */}
        <div className="px-4 pb-4 pt-2 sm:px-6">
          <div className="mx-auto max-w-4xl">
            {notice && (
              <p className="mb-2 rounded-xl bg-arena-100 px-3 py-2 text-xs font-medium text-arena-900 animate-fade-up dark:bg-arena-900/40 dark:text-arena-100" role="alert">
                {notice}
              </p>
            )}
            <form
              className="glass-strong flex items-end gap-2 rounded-3xl p-2 pl-4 transition focus-within:shadow-glow"
              onSubmit={(event) => {
                event.preventDefault();
                sendMessage(input);
              }}
            >
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleKeyDown}
                rows={1}
                maxLength={600}
                placeholder="Ej: 1 millón para 4 días de playa…"
                className="max-h-40 min-h-[44px] flex-1 resize-none bg-transparent py-3 text-sm text-tinta-900 placeholder:text-tinta-700/40 focus:outline-none dark:text-white dark:placeholder:text-selva-100/30"
                aria-label="Mensaje para ViajaIA"
              />
              <VoiceControls
                ref={voiceRef}
                disabled={isLoading}
                handsFree={handsFree}
                onToggleHandsFree={() => {
                  if (handsFree) stopSpeaking();
                  setHandsFree((value) => !value);
                }}
                onTranscript={setInput}
                onFinalTranscript={(text) => (handsFree ? sendMessage(text) : setInput(text))}
                onError={setNotice}
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-selva-600 to-selva-800 text-white shadow-lg transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Enviar mensaje"
              >
                <SendHorizontal className="h-5 w-5" />
              </button>
            </form>
            <p className="mt-2 text-center text-[11px] text-tinta-700/50 dark:text-selva-100/40">
              Precios estimados en COP por persona · Datos de hoteles de demostración · Tu voz se procesa en el navegador y no se guarda.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
