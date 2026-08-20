const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";
const ORIGIN = BASE_URL.replace(/\/api\/?$/, "");

export async function apiRequest(path, { method = "GET", body, token } = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const isJson = res.headers.get("content-type")?.includes("application/json");
  const data = isJson ? await res.json() : null;

  if (!res.ok) {
    throw new Error(data?.error || "Une erreur est survenue");
  }
  return data;
}

export async function apiUpload(path, { file, token }) {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${BASE_URL}${path}`, {
    method: "POST",
    headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: formData,
  });

  const isJson = res.headers.get("content-type")?.includes("application/json");
  const data = isJson ? await res.json() : null;

  if (!res.ok) {
    throw new Error(data?.error || "Échec de l'envoi du fichier");
  }
  return data;
}

export function fileUrl(filename) {
  return filename ? `${ORIGIN}/uploads/${filename}` : null;
}
