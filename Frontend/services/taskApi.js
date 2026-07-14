// Tout ce qui concerne "comment on parle au backend" vit ici.
// TaskContext.js ne s'occupe plus que de l'état de l'app, plus de fetch brut.

const url = process.env.EXPO_PUBLIC_URL_BACKEND;

export const ENDPOINTS = {
  signin: "/user/signin",
  signup: "/user/signup",
  getUser: "/user/get-user",
  getTasks: "/task/get-tasks",
  getRewards: "/reward/get-rewards",
  getRewardsPartenaire: "/reward/get-rewards-partenaire",
  getPartenaire: "/user/get-partenaire",
  addTask: "/task/add-task",
  toggleTaskValid: "/task/toggle-task-valid",
  updateTask: "/task/update-task",
  deleteTask: "/task/delete-task",
  updatePoints: "/user/update-points",
  updateName: "/user/update-name",
  updateMail: "/user/update-mail",
  updatePassword: "/user/update-password",
  changePartenaire: "/user/change-partenaire",
  addReward: "/reward/add-reward",
  editReward: "/reward/edit-reward",
  deleteReward: "/reward/delete-reward",
};

// Messages d'erreur de l'API traduits en français
const ERROR_MESSAGES = {
  "Missing fields": "Tous les champs sont obligatoires.",
  "Missing token": "Session expirée, reconnecte-toi.",
  "Missing token or id": "Erreur système",
  "Missing token or new_name": "Erreur système",
  "Missing token or new_mail": "Erreur système",
  "Missing token or passwords": "Erreur système",
  "Missing token or mail": "Erreur système",
  "Missing token or points": "Erreur système",
  "Missing token, name or points": "Tous les champs sont obligatoires.",
  "Invalid token": "Session expirée, reconnecte-toi.",
  "Invalid time range": "L'heure de fin doit être après l'heure de début.",
  "Points must be > 0": "Les points doivent être supérieurs à 0.",
  "User already exists": "Un compte existe déjà avec cet email.",
  "User not found": "Aucun compte trouvé avec cet email.",
  "Wrong password": "Mot de passe incorrect.",
  "Wrong old password": "L'ancien mot de passe est incorrect.",
  "Email already in use": "Cet email est déjà utilisé.",
  "Partner not found": "Aucun utilisateur trouvé avec cet email.",
  "You cannot set yourself as partner":
    "Tu ne peux pas te mettre toi-même en partenaire.",
  "Task not found": "Tâche introuvable.",
  "Reward not found": "Récompense introuvable.",
};

function translateError(error) {
  return (
    ERROR_MESSAGES[error] || "Une erreur est survenue, réessaie plus tard."
  );
}

// Réessaie en cas d'échec réseau ou de réponse 5xx (utile sur React Native où les
// "Network request failed" sont parfois aléatoires, et pour absorber un cold start Railway).
async function fetchRetry(input, init, retries = 2, delay = 1500) {
  for (let i = 0; i <= retries; i++) {
    try {
      const res = await fetch(input, init);
      if (res.status >= 500 && i < retries) {
        await new Promise((resolve) => setTimeout(resolve, delay));
        continue;
      }
      return res;
    } catch (err) {
      if (i < retries) {
        await new Promise((resolve) => setTimeout(resolve, delay));
        continue;
      }
      throw err;
    }
  }
}

// Le token est absent sur les routes publiques (signin, signup) : on n'envoie
// alors pas d'en-tête d'autorisation.
function buildHeaders(token, hasBody) {
  const headers = {};
  if (hasBody) headers["Content-Type"] = "application/json";
  if (token) headers.authorization = token;
  return headers;
}

// Requête générique utilisée par toutes les fonctions du contexte ET par les
// écrans d'authentification : centralise fetchRetry + parsing JSON + traduction
// d'erreur, pour ne plus recopier ce squelette partout.
//
// - result: true/false selon si l'appel a réussi
// - msg: message d'erreur déjà traduit en français (vide si succès)
// - data: réponse JSON brute (null uniquement en cas d'échec réseau)
export async function apiRequest(method, endpoint, token, body) {
  const hasBody = body !== undefined;

  try {
    const res = await fetchRetry(`${url}${endpoint}`, {
      method,
      headers: buildHeaders(token, hasBody),
      body: hasBody ? JSON.stringify(body) : undefined,
    });

    const data = await res.json();

    if (data.result) return { result: true, msg: "", data };
    return { result: false, msg: translateError(data.error), data };
  } catch {
    return {
      result: false,
      msg: "Impossible de contacter le serveur.",
      data: null,
    };
  }
}
