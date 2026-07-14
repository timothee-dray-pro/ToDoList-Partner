// Insère automatiquement le ":" après les 2 premiers chiffres tapés (08 -> 08:, 0830 -> 08:30)
export function formatTimeInput(value) {
  const digits = value.replace(/\D/g, "");
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}:${digits.slice(2, 4)}`;
}

// Vérifie qu'une heure est bien au format HH:MM (00:00 à 23:59)
export function isValidTime(time) {
  return /^([01]\d|2[0-3]):([0-5]\d)$/.test(time);
}

// Formate une date ISO en "HH:MM", en UTC (les tâches sont stockées en UTC, voir AddTask)
export function formatHeureUTC(isoString) {
  const date = new Date(isoString);
  return `${String(date.getUTCHours()).padStart(2, "0")}:${String(date.getUTCMinutes()).padStart(2, "0")}`;
}
