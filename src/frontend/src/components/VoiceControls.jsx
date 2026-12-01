import { useState, useRef } from "react";
import { Mic, MicOff, Volume2, VolumeX } from "lucide-react";

export default function VoiceControls({
  onTranscriptResult,
  handsFreeEnabled,
  onToggleHandsFree,
  disabled,
}) {
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState("");
  const recognitionRef = useRef(null);

  const toggleListening = () => {
    setVoiceError("");

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceError("Tu navegador no soporta dictado por voz. Usa Chrome o Edge.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "es-CO";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      onTranscriptResult(transcript);
    };

    recognition.onerror = () => {
      setVoiceError("No se pudo capturar audio. Revisa permisos o escribe tu mensaje.");
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  return (
    <div className="flex items-center gap-2">
      {isListening && (
        <div
          className="flex items-center gap-1 px-2.5 py-1.5 bg-rose-50 border border-rose-200 rounded-xl"
          title="Escuchando..."
        >
          <span className="w-1 h-4 bg-rose-500 rounded-full animate-wave-1" />
          <span className="w-1 h-4 bg-rose-500 rounded-full animate-wave-2" />
          <span className="w-1 h-4 bg-rose-500 rounded-full animate-wave-3" />
          <span className="w-1 h-4 bg-rose-500 rounded-full animate-wave-4" />
          <span className="text-xs font-medium text-rose-600 ml-1">Hablando...</span>
        </div>
      )}

      <button
        type="button"
        onClick={toggleListening}
        disabled={disabled}
        aria-label={isListening ? "Detener grabación de voz" : "Hablar por micrófono"}
        className={`p-2.5 rounded-xl transition-colors ${
          isListening
            ? "bg-rose-600 text-white hover:bg-rose-700"
            : "bg-slate-100 text-slate-700 hover:bg-slate-200"
        } disabled:opacity-50`}
        title="Entrada por voz"
      >
        {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
      </button>

      <button
        type="button"
        onClick={onToggleHandsFree}
        aria-label="Alternar lectura en voz alta"
        className={`p-2.5 rounded-xl transition-colors ${
          handsFreeEnabled
            ? "bg-sky-600 text-white hover:bg-sky-700"
            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
        }`}
        title={handsFreeEnabled ? "Modo manos libres activado" : "Activar lectura por voz"}
      >
        {handsFreeEnabled ? (
          <Volume2 className="w-5 h-5" />
        ) : (
          <VolumeX className="w-5 h-5" />
        )}
      </button>

      {voiceError && (
        <span className="text-xs text-rose-600 hidden sm:inline">{voiceError}</span>
      )}
    </div>
  );
}