// Petit wrapper autour de fetch pour ne pas réécrire le même boilerplate
// (headers JSON, parsing, gestion des erreurs réseau) dans chaque écran d'auth.

const url = process.env.EXPO_PUBLIC_URL_BACKEND;

export async function postJSON(endpoint, body) {
  try {
    const res = await fetch(`${url}${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const data = await res.json();
    return { networkError: false, data };
  } catch (err) {
    return { networkError: true, data: null };
  }
}
