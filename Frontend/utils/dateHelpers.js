// Toutes les fonctions liées aux dates/heures du calendrier sont ici
// pour pouvoir les réutiliser ailleurs sans dupliquer la logique.

// Convertit une heure ISO en heure décimale (ex: 14:30 -> 14.5)
// On utilise l'heure UTC ici car AddTask enregistre volontairement les heures en UTC
export function toDecimalHour(isoString) {
  const date = new Date(isoString);
  return date.getUTCHours() + date.getUTCMinutes() / 60;
}

// Calcule la durée entre deux dates ISO, en heures
export function getDurationInHours(startIso, endIso) {
  return (new Date(endIso) - new Date(startIso)) / (1000 * 60 * 60);
}

// Transforme n'importe quelle date (objet Date ou string ISO) en clé "YYYY-MM-DD"
// Sert à comparer deux jours sans se soucier des heures/minutes
// (remplace les anciennes toLocalDateString + dateToLocalString qui faisaient la même chose)
export function toLocalDateKey(dateOrIso) {
  const date = new Date(dateOrIso);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Formate une date en "lundi 14 juillet" avec la première lettre en majuscule
export function formatDayHeader(date) {
  const formatted = date.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}
