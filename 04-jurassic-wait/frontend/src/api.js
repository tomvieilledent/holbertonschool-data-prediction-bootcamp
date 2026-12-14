const API_URL = (import.meta.env.VITE_API_URL ?? "/api").replace(/\/$/, "");
const TIMEOUT_MS = 10000;

export class ApiError extends Error {
  constructor(kind, message) {
    super(message);
    this.kind = kind; // "validation" | "unavailable" | "network" | "server"
  }
}

/** Envoie les conditions de visite à POST /predict et retourne le JSON reçu. */
export async function predict(conditions) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  let response;
  try {
    response = await fetch(`${API_URL}/predict`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(conditions),
      signal: controller.signal,
    });
  } catch {
    throw new ApiError("network", "Le service ne répond pas. Vérifiez votre connexion puis réessayez.");
  } finally {
    clearTimeout(timer);
  }

  if (response.status === 422) {
    throw new ApiError("validation", "Certaines conditions ne sont pas valides. Vérifiez le formulaire.");
  }
  if (response.status === 503) {
    throw new ApiError("unavailable", "Le service est momentanément indisponible. Réessayez dans un instant.");
  }
  if (!response.ok) {
    throw new ApiError("server", "Une erreur est survenue. Réessayez dans un instant.");
  }

  let body;
  try {
    body = await response.json();
  } catch {
    throw new ApiError("server", "La réponse du service est illisible. Réessayez.");
  }
  if (!Array.isArray(body?.predictions)) {
    throw new ApiError("server", "La réponse du service est incomplète. Réessayez.");
  }
  return body;
}
