import { View, ScrollView, StyleSheet } from "react-native";
import Task from "./Task";
import useCalendarDay from "../hooks/useCalendarDay";
import { formatDayHeader } from "../utils/dateHelpers";
import { COLORS, RADIUS, SPACING, AppText, IconButton, Skeleton } from "./ui";

// Composant vide par défaut pour éviter un crash si personne ne passe onError
const NOOP = () => {};

const LARGEUR_COLONNE_HEURES = 46;

export default function DayCalendar({
  taches = [],
  onError = NOOP,
  loading = false,
  refreshControl,
}) {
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
      {/* Navigation entre les jours */}
      <View style={styles.navHeader}>
        <IconButton
          onPress={goToPreviousDay}
          size={36}
          color={COLORS.primaryLight}
        >
          <AppText style={styles.navArrow}>‹</AppText>
        </IconButton>

        <View style={styles.navCenter}>
          <Skeleton show={loading} width={120} height={21}>
            <AppText variant="body" style={styles.navDate}>
              {formatDayHeader(selectedDate)}
            </AppText>
          </Skeleton>
          {isToday && <AppText style={styles.navToday}>Aujourd'hui</AppText>}
          {isFuture && <AppText style={styles.navFuture}>À venir</AppText>}
        </View>

        <IconButton onPress={goToNextDay} size={36} color={COLORS.primaryLight}>
          <AppText style={styles.navArrow}>›</AppText>
        </IconButton>
      </View>

      {/* Bandeau "en attente" pour les jours futurs */}
      {isFuture && (
        <View style={styles.futureBanner}>
          <AppText variant="caption" style={styles.futureBannerText}>
            ⏳ Ces tâches sont en attente — elles ne peuvent pas être cochées
            avant leur jour.
          </AppText>
        </View>
      )}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        refreshControl={refreshControl}
      >
        {loading ? (
          <View style={{ gap: SPACING.md }}>
            {[0, 1, 2].map((i) => (
              <View key={i} style={styles.fakeTaskRow}>
                <Skeleton show width={40} height={12} />
                <Skeleton show width="70%" height={54} radius={RADIUS.lg} />
              </View>
            ))}
          </View>
        ) : tachesDuJour.length === 0 ? (
          <View style={styles.emptyContainer}>
            <AppText variant="body" style={styles.emptyText}>
              {isFuture
                ? "Aucune tâche prévue ce jour 📅"
                : "Aucune tâche ce jour 🎉"}
            </AppText>
          </View>
        ) : (
          <View style={{ flexDirection: "row" }}>
            {/* Colonne des heures, à gauche */}
            <View style={{ width: LARGEUR_COLONNE_HEURES }}>
              {hours.map((hour) => (
                <View
                  key={hour}
                  style={[styles.hourCell, { height: HEURE_HAUTEUR_PX }]}
                >
                  <AppText variant="caption" style={styles.hourLabel}>
                    {String(hour).padStart(2, "0")}h
                  </AppText>
                </View>
              ))}
            </View>

            {/* Zone des tâches, positionnées en absolu selon leur heure */}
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
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  navArrow: {
    fontSize: 22,
    color: COLORS.primary,
    lineHeight: 26,
  },
  navCenter: {
    alignItems: "center",
  },
  navDate: {
    fontWeight: "600",
  },
  navToday: {
    fontSize: 11,
    color: COLORS.primary,
    fontWeight: "500",
    marginTop: 2,
  },
  navFuture: {
    fontSize: 11,
    color: COLORS.warning,
    fontWeight: "500",
    marginTop: 2,
  },
  futureBanner: {
    backgroundColor: COLORS.warningBackground,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.warningBorder,
    paddingHorizontal: 16,
    paddingVertical: SPACING.sm,
  },
  futureBannerText: {
    color: COLORS.warningText,
    textAlign: "center",
  },
  content: {
    paddingHorizontal: SPACING.md,
    paddingBottom: 40,
    paddingTop: SPACING.md,
  },
  fakeTaskRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
  },
  emptyContainer: {
    alignItems: "center",
    paddingTop: 60,
  },
  emptyText: {
    color: COLORS.textMuted,
    fontStyle: "italic",
  },
  hourCell: {
    justifyContent: "flex-start",
    paddingTop: SPACING.xs,
  },
  hourLabel: {
    textAlign: "right",
    paddingRight: SPACING.sm,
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
    backgroundColor: COLORS.border,
  },
});
