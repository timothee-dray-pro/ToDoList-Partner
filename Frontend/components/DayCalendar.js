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

const toLocalDateString = (isoString) => {
  const d = new Date(isoString);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const formatDayHeader = (date) => {
  return date.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
};

const dateToLocalString = (date) => {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

export default function DayCalendar({ taches = [], onError }) {
  const today = useMemo(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }, []);

  const [selectedDate, setSelectedDate] = useState(today);

  const goToPreviousDay = () => {
    const prev = new Date(selectedDate);
    prev.setDate(prev.getDate() - 1);
    setSelectedDate(prev);
  };

  const goToNextDay = () => {
    const next = new Date(selectedDate);
    next.setDate(next.getDate() + 1);
    setSelectedDate(next);
  };

  const isToday = dateToLocalString(selectedDate) === dateToLocalString(today);
  const isFuture = selectedDate > today;

  const tachesduJour = useMemo(() => {
    const selectedStr = dateToLocalString(selectedDate);
    console.log(
      "FILTRE:",
      taches.map((t) => ({
        raw: t.heureDebut,
        calculé: toLocalDateString(t.heureDebut),
        cible: selectedStr,
      })),
    );
    return taches.filter(
      (t) => toLocalDateString(t.heureDebut) === selectedStr,
    );
  }, [taches, selectedDate]);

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
          <Text style={styles.navDate}>
            {formatDayHeader(selectedDate).charAt(0).toUpperCase() +
              formatDayHeader(selectedDate).slice(1)}
          </Text>
          {isToday && <Text style={styles.navToday}>Aujourd'hui</Text>}
          {isFuture && <Text style={styles.navFuture}>À venir</Text>}
        </View>

        <Pressable onPress={goToNextDay} style={styles.navBtn}>
          <Text style={styles.navArrow}>›</Text>
        </Pressable>
      </View>

      {/* Bandeau "en attente" pour les jours futurs */}
      {isFuture && (
        <View style={styles.futureBanner}>
          <Text style={styles.futureBannerText}>
            ⏳ Ces tâches sont en attente — elles ne peuvent pas être cochées
            avant leur jour.
          </Text>
        </View>
      )}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {tachesduJour.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              {isFuture
                ? "Aucune tâche prévue ce jour 📅"
                : "Aucune tâche ce jour 🎉"}
            </Text>
          </View>
        ) : (
          <View style={{ flexDirection: "row" }}>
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
                    isPending={isFuture}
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
  navArrow: {
    fontSize: 22,
    color: "#7F77DD",
    lineHeight: 26,
  },
  navCenter: {
    alignItems: "center",
  },
  navDate: {
    fontSize: 15,
    fontWeight: "600",
    color: "#2d2a4a",
  },
  navToday: {
    fontSize: 11,
    color: "#7F77DD",
    fontWeight: "500",
    marginTop: 2,
  },
  navFuture: {
    fontSize: 11,
    color: "#F59E0B",
    fontWeight: "500",
    marginTop: 2,
  },
  futureBanner: {
    backgroundColor: "#FEF3C7",
    borderBottomWidth: 1,
    borderBottomColor: "#FDE68A",
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  futureBannerText: {
    fontSize: 12,
    color: "#92400E",
    textAlign: "center",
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
