import { View, Text, ScrollView, StyleSheet, Pressable } from "react-native";
import Task from "./Task";
import useCalendarDay from "../hooks/useCalendarDay";
import { formatDayHeader } from "../utils/dateHelpers";

// Composant vide par défaut pour éviter un crash si personne ne passe onError
const NOOP = () => {};

export default function DayCalendar({ taches = [], onError = NOOP }) {
  const {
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
  } = useCalendarDay(taches);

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
        {tachesDuJour.length === 0 ? (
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
                  style={[styles.hourCell, { height: HEURE_HAUTEUR_PX }]}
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
                    { top: (hour - startHour) * HEURE_HAUTEUR_PX },
                  ]}
                />
              ))}

              {positionedTasks.map(({ tache, top, left, height, duree }) => (
                <View
                  key={tache.id}
                  style={{ position: "absolute", top, height, left, right: 0 }}
                >
                  <Task
                    id={tache.id}
                    text={tache.name}
                    point={tache.points}
                    valid={tache.valid}
                    heureDebut={tache.heureDebut}
                    heureFin={tache.heureFin}
                    duree={duree}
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
