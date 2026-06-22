import { useMemo } from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import Task from "./Task";

// Date ISO -> heures décimales locales : "2026-06-22T10:00:00.000Z" -> 10.0
const toDecimalHour = (isoString) => {
  const d = new Date(isoString);
  return d.getHours() + d.getMinutes() / 60;
};

export default function DayCalendar({ taches = [], onError }) {
  // Bornes auto : de la 1re heure de début à la dernière heure de fin
  const hours = useMemo(() => {
    if (taches.length === 0) return [];
    const start = Math.floor(
      Math.min(...taches.map((t) => toDecimalHour(t.heureDebut))),
    );
    const end = Math.ceil(
      Math.max(...taches.map((t) => toDecimalHour(t.heureFin))),
    );
    const list = [];
    for (let h = start; h <= end; h++) list.push(h);
    return list;
  }, [taches]);

  // Tâches qui démarrent dans le créneau [hour, hour+1[
  const tasksForHour = (hour) =>
    taches.filter((t) => {
      const d = toDecimalHour(t.heureDebut);
      return d >= hour && d < hour + 1;
    });

  return (
    <ScrollView
      style={{ marginTop: 30 }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.content}
    >
      {hours.map((hour) => {
        const hourTasks = tasksForHour(hour);
        return (
          <View key={hour}>
            <View style={styles.separator} />
            <View style={styles.row}>
              <Text style={styles.hourLabel}>
                {String(hour).padStart(2, "0")}h
              </Text>
              <View style={styles.cards}>
                {hourTasks.length === 0 ? (
                  <Text style={styles.empty}>Aucune tâche</Text>
                ) : (
                  hourTasks.map((tache, index) => (
                    <Task
                      key={index}
                      id={tache.id}
                      text={tache.name}
                      point={tache.points}
                      valid={tache.valid}
                      heureDebut={tache.heureDebut}
                      heureFin={tache.heureFin}
                      onError={onError}
                    />
                  ))
                )}
              </View>
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  separator: {
    height: 1,
    backgroundColor: "#efedf5",
    marginLeft: 46,
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    minHeight: 56,
  },
  hourLabel: {
    width: 34,
    fontSize: 13,
    color: "#9e99b5",
    paddingTop: 16,
    textAlign: "right",
    marginRight: 12,
  },
  cards: {
    flex: 1,
    justifyContent: "center",
    paddingVertical: 4,
  },
  empty: {
    fontSize: 13,
    fontStyle: "italic",
    color: "#b8b5c7",
    paddingVertical: 8,
  },
});
