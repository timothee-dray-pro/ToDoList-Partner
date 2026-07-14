// Règles de validation centralisées : avant, Signup.js et Profil.js avaient
// chacun leur propre version (partielle, dans le cas de Profil.js) de ces règles.
// Un seul endroit à modifier maintenant si la politique de sécurité change.

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CARACTERE_SPECIAL_REGEX = /[!@#$%^&*(),.?":{}|<>_\-\\/[\]`~]/;

export const MOT_DE_PASSE_LONGUEUR_MIN = 8;
export const MOT_DE_PASSE_LONGUEUR_MAX = 64;

export function isValidEmail(email) {
  return EMAIL_REGEX.test(email);
}

// Renvoie le premier message d'erreur trouvé, ou null si le mot de passe est valide.
// Utilisé à l'inscription ET au changement de mot de passe pour garantir la même règle partout.
export function getPasswordError(password) {
  if (password.length < MOT_DE_PASSE_LONGUEUR_MIN) {
    return `Le mot de passe doit contenir au moins ${MOT_DE_PASSE_LONGUEUR_MIN} caractères.`;
  }
  if (password.length > MOT_DE_PASSE_LONGUEUR_MAX) {
    return `Le mot de passe ne peut pas dépasser ${MOT_DE_PASSE_LONGUEUR_MAX} caractères.`;
  }
  if (!/[A-Z]/.test(password)) {
    return "Le mot de passe doit contenir au moins une majuscule.";
  }
  if (!/[0-9]/.test(password)) {
    return "Le mot de passe doit contenir au moins un chiffre.";
  }
  if (!CARACTERE_SPECIAL_REGEX.test(password)) {
    return "Le mot de passe doit contenir au moins un caractère spécial.";
  }
  return null;
}
