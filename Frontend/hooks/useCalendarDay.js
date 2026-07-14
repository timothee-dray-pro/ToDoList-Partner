import { useMemo, useState } from "react";
import {
  toDecimalHour,
  getDurationInHours,
  toLocalDateKey,
} from "../utils/dateHelpers";

const HEURE_HAUTEUR_PX = 60;
const HEURE_DEBUT_PAR_DEFAUT = 8;
const HEURE_FIN_PAR_DEFAUT = 18;

// Quand deux tâches se chevauchent le même jour, on les décale
// légèrement pour qu'on puisse encore voir qu'il y en a plusieurs
const DECALAGE_VERTICAL_CHEVAUCHEMENT = 4;
const DECALAGE_HORIZONTAL_CHEVAUCHEMENT = 6;

// Toute la logique de "quel jour on regarde" + "où placer les tâches" vit ici
// pour que DayCalendar.js ne s'occupe que de l'affichage
export default function useCalendarDay(taches) {
  const today = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  const [selectedDate, setSelectedDate] = useState(today);

  const goToPreviousDay = () => {
    const previousDay = new Date(selectedDate);
    previousDay.setDate(previousDay.getDate() - 1);
    setSelectedDate(previousDay);
  };

  const goToNextDay = () => {
    const nextDay = new Date(selectedDate);
    nextDay.setDate(nextDay.getDate() + 1);
    setSelectedDate(nextDay);
  };

  const isToday = toLocalDateKey(selectedDate) === toLocalDateKey(today);
  const isFuture = selectedDate > today;

  const tachesDuJour = useMemo(() => {
    const selectedDayKey = toLocalDateKey(selectedDate);
    return taches.filter(
      (tache) => toLocalDateKey(tache.heureDebut) === selectedDayKey,
    );
  }, [taches, selectedDate]);

  const { startHour, endHour } = useMemo(() => {
    if (tachesDuJour.length === 0) {
      return {
        startHour: HEURE_DEBUT_PAR_DEFAUT,
        endHour: HEURE_FIN_PAR_DEFAUT,
      };
    }

    const start = Math.floor(
      Math.min(...tachesDuJour.map((t) => toDecimalHour(t.heureDebut))),
    );
    const end = Math.ceil(
      Math.max(...tachesDuJour.map((t) => toDecimalHour(t.heureFin))),
    );
    return { startHour: start, endHour: end };
  }, [tachesDuJour]);

  const hours = useMemo(() => {
    const list = [];
    for (let hour = startHour; hour <= endHour; hour++) list.push(hour);
    return list;
  }, [startHour, endHour]);

  const totalHeight = (endHour - startHour) * HEURE_HAUTEUR_PX;

  const positionedTasks = useMemo(() => {
    return tachesDuJour.map((tache, index) => {
      const debut = toDecimalHour(tache.heureDebut);
      const fin = toDecimalHour(tache.heureFin);

      return {
        tache,
        top:
          (debut - startHour) * HEURE_HAUTEUR_PX +
          index * DECALAGE_VERTICAL_CHEVAUCHEMENT,
        left: index * DECALAGE_HORIZONTAL_CHEVAUCHEMENT,
        height: (fin - debut) * HEURE_HAUTEUR_PX,
        duree: getDurationInHours(tache.heureDebut, tache.heureFin),
      };
    });
  }, [tachesDuJour, startHour]);

  return {
    selectedDate,
    isToday,
    isFuture,
    goToPreviousDay,
    goToNextDay,
    tachesDuJour,
    hours,
    startHour,
    totalHeight,
    positionedTasks,
    HEURE_HAUTEUR_PX,
  };
}
