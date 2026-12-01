// Cliente HTTP de ViajaIA: habla directamente con FastAPI (sin mocks).
// La URL se puede cambiar con la variable de entorno VITE_API_URL.

export const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";
const REQUEST_TIMEOUT_MS = 20000;

export class BackendOfflineError extends Error {
  constructor() {
    super(
      "No pude conectarme con el servidor de ViajaIA. Verifica que el backend esté encendido " +
        "(uvicorn src.backend.main:app --port 8000)."
    );
    this.name = "BackendOfflineError";
  }
}

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function request(path, options = {}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      signal: controller.signal,
      headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    });
  } catch (error) {
    if (error.name === "AbortError") {
      throw new ApiError("El servidor tardó demasiado en responder. Intenta de nuevo.", 408);
    }
    throw new BackendOfflineError();
  } finally {
    clearTimeout(timeoutId);
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }
  if (!response.ok) {
    const detail = data?.detail || "Ocurrió un error inesperado en el servidor.";
    throw new ApiError(typeof detail === "string" ? detail : "Datos inválidos.", response.status);
  }
  return data;
}

/** Envía un turno de conversación y el contexto acumulado del viajero. */
export function sendChatMessage(message, context = {}) {
  return request("/api/chat", {
    method: "POST",
    body: JSON.stringify({ message, context }),
  });
}

/** Estado del backend y de los modelos cargados. */
export function checkHealth() {
  return request("/api/health");
}

/** Catálogo de destinos colombianos con filtros opcionales. */
export function fetchDestinos(params = {}) {
  const query = new URLSearchParams(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== "")
  ).toString();
  return request(`/api/destinos${query ? `?${query}` : ""}`);
}
