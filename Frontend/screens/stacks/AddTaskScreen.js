import {
  Pressable,
  StyleSheet,
  View,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useEffect, useState, useMemo } from "react";
import SelectorButtons from "../../components/SelectorButtons";
import { useTasks } from "../../context/TaskContext";
import { useToast } from "../../context/ToastContext";
import { formatTimeInput, isValidTime } from "../../utils/timeHelpers";
import {
  COLORS,
  RADIUS,
  SPACING,
  AppText,
  Button,
  TextField,
  ScreenHeader,
} from "../../components/ui";

const NOMBRE_DE_JOURS_PROPOSES = 30;
const NOM_TACHE_LONGUEUR_MAX = 20;

const generateDays = () => {
  const days = [];
  for (let i = 1; i <= NOMBRE_DE_JOURS_PROPOSES; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);
    date.setHours(0, 0, 0, 0);
    days.push(date);
  }
  return days;
};

const formatShortDay = (date) => {
  const jourSemaine = date.toLocaleDateString("fr-FR", { weekday: "short" });
  return {
    jourSemaine: jourSemaine.charAt(0).toUpperCase() + jourSemaine.slice(1, 3),
    jourMois: date.getDate(),
  };
};

const formatLongDay = (date) => {
  const str = date.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  return str.charAt(0).toUpperCase() + str.slice(1);
};

// Regroupe toutes les vérifications du formulaire, pour garder addTask() lisible.
// Renvoie un message d'erreur (string) si un champ est invalide, sinon null.
const validateTaskForm = ({ name, heureDebut, heureFin }) => {
  if (name === "") return "Le nom de la tâche est obligatoire.";
  if (name.length > NOM_TACHE_LONGUEUR_MAX) {
    return `Le nom de la tâche ne peut pas dépasser ${NOM_TACHE_LONGUEUR_MAX} caractères.`;
  }
  if (!isValidTime(heureDebut))
    return "Heure de début invalide (format HH:MM).";
  if (!isValidTime(heureFin)) return "Heure de fin invalide (format HH:MM).";
  if (heureDebut >= heureFin)
    return "L'heure de fin doit être après l'heure de début.";
  return null;
};

export default function AddTaskScreen({ navigation }) {
  const days = useMemo(() => generateDays(), []);

  const [name, setName] = useState("");
  const [point, setPoint] = useState(5);
  const [selectedDay, setSelectedDay] = useState(days[0]);
  const [heureDebut, setHeureDebut] = useState("");
  const [heureFin, setHeureFin] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const { addTask: addTaskToServer, token } = useTasks();
  const { showToast } = useToast();

  useEffect(() => {
    if (!token) navigation.replace("Authentification");
  }, [token]);

  const addTask = async () => {
    const erreur = validateTaskForm({ name, heureDebut, heureFin });
    if (erreur) {
      showToast(erreur);
      return;
    }

    const [heureD, minuteD] = heureDebut.split(":").map(Number);
    const [heureF, minuteF] = heureFin.split(":").map(Number);

    const debutISO = new Date(selectedDay);
    debutISO.setUTCHours(heureD, minuteD, 0, 0);

    const finISO = new Date(selectedDay);
    finISO.setUTCHours(heureF, minuteF, 0, 0);

    setIsLoading(true);
    const res = await addTaskToServer(
      name,
      point,
      debutISO.toISOString(),
      finISO.toISOString(),
    );
    setIsLoading(false);

    if (!res.result) {
      showToast(res.msg);
      return;
    }

    showToast("Tâche ajoutée avec succès !", {
      type: "success",
      duration: 2000,
    });
    navigation.navigate("Tabs");
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={{ flex: 1 }}>
        <ScreenHeader
          title="Nouvelle tâche"
          onBack={() => navigation.navigate("Tabs")}
        />

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.body}
          keyboardShouldPersistTaps="handled"
        >
          <TextField
            label="Nom de la tâche"
            placeholder="Ex: Faire la lessive..."
            onChangeText={setName}
            value={name}
            maxLength={NOM_TACHE_LONGUEUR_MAX}
          />

          {/* Sélecteur de jour */}
          <View style={styles.section}>
            <AppText variant="label">Jour</AppText>
            <AppText variant="caption" style={styles.selectedDayLabel}>
              {formatLongDay(selectedDay)}
            </AppText>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.daysScroll}
            >
              {days.map((day) => {
                const { jourSemaine, jourMois } = formatShortDay(day);
                const isSelected =
                  day.toDateString() === selectedDay.toDateString();

                return (
                  <Pressable
                    key={day.toISOString()}
                    onPress={() => setSelectedDay(day)}
                    style={[
                      styles.dayPill,
                      isSelected && styles.dayPillSelected,
                    ]}
                  >
                    <AppText
                      style={[
                        styles.dayWeekday,
                        isSelected && styles.dayTextSelected,
                      ]}
                    >
                      {jourSemaine}
                    </AppText>
                    <AppText
                      style={[
                        styles.dayNumber,
                        isSelected && styles.dayTextSelected,
                      ]}
                    >
                      {jourMois}
                    </AppText>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          {/* Heures */}
          <View style={styles.hoursRow}>
            <View style={styles.hourBlock}>
              <TextField
                label="Début"
                placeholder="08:00"
                keyboardType="numeric"
                maxLength={5}
                value={heureDebut}
                onChangeText={(v) => setHeureDebut(formatTimeInput(v))}
              />
            </View>

            <AppText style={styles.hourArrow}>→</AppText>

            <View style={styles.hourBlock}>
              <TextField
                label="Fin"
                placeholder="09:00"
                keyboardType="numeric"
                maxLength={5}
                value={heureFin}
                onChangeText={(v) => setHeureFin(formatTimeInput(v))}
              />
            </View>
          </View>

          {/* Points */}
          <View style={styles.section}>
            <AppText variant="label">Points attribués</AppText>
            <SelectorButtons onChange={setPoint} value={point} />
          </View>

          <Button
            label="Ajouter la tâche"
            onPress={addTask}
            variant="primary"
            loading={isLoading}
          />
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  body: {
    padding: SPACING.xl,
    gap: 24,
    paddingBottom: 50,
  },
  section: {
    gap: SPACING.sm,
  },
  selectedDayLabel: {
    color: COLORS.primary,
    fontWeight: "600",
  },
  daysScroll: {
    gap: SPACING.sm,
    paddingVertical: SPACING.xs,
  },
  dayPill: {
    width: 46,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.md,
    alignItems: "center",
    backgroundColor: COLORS.primaryLight,
  },
  dayPillSelected: {
    backgroundColor: COLORS.primary,
  },
  dayWeekday: {
    fontSize: 11,
    color: COLORS.primary,
    fontWeight: "500",
    marginBottom: 2,
  },
  dayNumber: {
    fontSize: 16,
    fontWeight: "600",
    color: COLORS.primary,
  },
  dayTextSelected: {
    color: COLORS.white,
  },
  hoursRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: SPACING.sm,
  },
  hourBlock: {
    flex: 1,
  },
  hourArrow: {
    fontSize: 20,
    color: COLORS.textMuted,
    paddingBottom: SPACING.md,
  },
});
