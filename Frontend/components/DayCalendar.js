import { useMemo, useState } from "react";
import { View, Text, ScrollView, StyleSheet, Pressable } from "react-native";
import Task from "./Task";

const HEURE_HAUTEUR = 60;

const toDecimalHour = (isoString) => {
  const d = new Date(isoString);
  return d.getUTCHours() + d.getUTCMinutes() / 60;
};

const dureeEnHeures = (debut, fin) => {
  return (new Date(fin) - new Date(debut)) / (1000 * 60 * 60);
};

// Retourne "YYYY-MM-DD" en UTC pour comparer les dates
const toLocalDateString = (isoString) => {
  const d = new Date(isoString);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

// Formate une date locale pour l'affichage du header (ex: "Lundi 23 juin")
const formatDayHeader = (date) => {
  return date.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
};

// Formate une date en "YYYY-MM-DD" en UTC pour la comparer aux tâches
const dateToLocalString = (date) => {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

export default function DayCalendar({ taches = [], onError }) {
  console.log(taches);
  // Aujourd'hui comme date de départ
  const today = useMemo(() => {
    const d = new Date();
    // On garde juste l'année/mois/jour local, on remet les heures à 0
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }, []);

  const [selectedDate, setSelectedDate] = useState(today);

  // Navigation — on ne peut pas aller au futur
  const goToPreviousDay = () => {
    const prev = new Date(selectedDate);
    prev.setDate(prev.getDate() - 1); // setDate local
    setSelectedDate(prev);
  };

  const goToNextDay = () => {
    const next = new Date(selectedDate);
    next.setDate(next.getDate() + 1); // setDate local, pas setUTCDate
    if (next <= today) setSelectedDate(next);
  };

  const isToday = dateToLocalString(selectedDate) === dateToLocalString(today);

  // Filtre les tâches du jour sélectionné (comparaison en UTC)
  const tachesduJour = useMemo(() => {
    const selectedStr = dateToLocalString(selectedDate);
    return taches.filter(
      (t) => toLocalDateString(t.heureDebut) === selectedStr,
    );
  }, [taches, selectedDate]);

  // Bornes horaires du jour
  const { startHour, endHour } = useMemo(() => {
    if (tachesduJour.length === 0) return { startHour: 8, endHour: 18 };
    const start = Math.floor(
      Math.min(...tachesduJour.map((t) => toDecimalHour(t.heureDebut))),
    );
    const end = Math.ceil(
      Math.max(...tachesduJour.map((t) => toDecimalHour(t.heureFin))),
    );
    return { startHour: start, endHour: end };
  }, [tachesduJour]);

  const hours = useMemo(() => {
    const list = [];
    for (let h = startHour; h <= endHour; h++) list.push(h);
    return list;
  }, [startHour, endHour]);

  const totalHeight = (endHour - startHour) * HEURE_HAUTEUR;

  const positionedTasks = useMemo(() => {
    if (tachesduJour.length === 0) return [];
    return tachesduJour.map((tache) => {
      const debut = toDecimalHour(tache.heureDebut);
      const fin = toDecimalHour(tache.heureFin);
      const top = (debut - startHour) * HEURE_HAUTEUR;
      const height = (fin - debut) * HEURE_HAUTEUR;
      return { tache, top, height };
    });
  }, [tachesduJour, startHour]);

  return (
    <View style={{ flex: 1 }}>
      {/* Header navigation */}
      <View style={styles.navHeader}>
        <Pressable onPress={goToPreviousDay} style={styles.navBtn}>
          <Text style={styles.navArrow}>‹</Text>
        </Pressable>

        <View style={styles.navCenter}>
          <Text style={styles.navDate}>{formatDayHeader(selectedDate)}</Text>
          {isToday && <Text style={styles.navToday}>Aujourd'hui</Text>}
        </View>

        {/* Flèche droite grisée si aujourd'hui */}
        <Pressable
          onPress={goToNextDay}
          style={[styles.navBtn, isToday && styles.navBtnDisabled]}
          disabled={isToday}
        >
          <Text style={[styles.navArrow, isToday && styles.navArrowDisabled]}>
            ›
          </Text>
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {tachesduJour.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Aucune tâche ce jour 🎉</Text>
          </View>
        ) : (
          <View style={{ flexDirection: "row" }}>
            {/* Labels d'heures */}
            <View style={{ width: 46 }}>
              {hours.map((hour) => (
                <View
                  key={hour}
                  style={[styles.hourCell, { height: HEURE_HAUTEUR }]}
                >
                  <Text style={styles.hourLabel}>
                    {String(hour).padStart(2, "0")}h
                  </Text>
                </View>
              ))}
            </View>

            {/* Zone des tâches */}
            <View style={[styles.tasksZone, { height: totalHeight }]}>
              {hours.map((hour) => (
                <View
                  key={hour}
                  style={[
                    styles.hourLine,
                    { top: (hour - startHour) * HEURE_HAUTEUR },
                  ]}
                />
              ))}

              {positionedTasks.map(({ tache, top, height }, i) => (
                <View
                  key={tache.id ?? i}
                  style={{
                    position: "absolute",
                    top: top + i * 4,
                    height: height,
                    left: i * 6,
                    right: 0,
                  }}
                >
                  <Task
                    id={tache.id}
                    text={tache.name}
                    point={tache.points}
                    valid={tache.valid}
                    heureDebut={tache.heureDebut}
                    heureFin={tache.heureFin}
                    duree={dureeEnHeures(tache.heureDebut, tache.heureFin)}
                    onError={onError}
                  />
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  navHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#efedf5",
    backgroundColor: "#ffffff",
  },
  navBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#eeedfe",
    alignItems: "center",
    justifyContent: "center",
  },
  navBtnDisabled: {
    backgroundColor: "#f5f5f5",
  },
  navArrow: {
    fontSize: 22,
    color: "#7F77DD",
    lineHeight: 26,
  },
  navArrowDisabled: {
    color: "#cccccc",
  },
  navCenter: {
    alignItems: "center",
  },
  navDate: {
    fontSize: 15,
    fontWeight: "600",
    color: "#2d2a4a",
    textTransform: "capitalize",
  },
  navToday: {
    fontSize: 11,
    color: "#7F77DD",
    fontWeight: "500",
    marginTop: 2,
  },
  content: {
    paddingHorizontal: 12,
    paddingBottom: 40,
    paddingTop: 12,
  },
  emptyContainer: {
    alignItems: "center",
    paddingTop: 60,
  },
  emptyText: {
    fontSize: 15,
    color: "#b8b5c7",
    fontStyle: "italic",
  },
  hourCell: {
    justifyContent: "flex-start",
    paddingTop: 4,
  },
  hourLabel: {
    fontSize: 12,
    color: "#9e99b5",
    textAlign: "right",
    paddingRight: 8,
  },
  tasksZone: {
    flex: 1,
    position: "relative",
  },
  hourLine: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: "#efedf5",
  },
});
