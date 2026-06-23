import {
  Pressable,
  StyleSheet,
  View,
  Text,
  TextInput,
  Animated,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useEffect, useState, useRef, useMemo } from "react";
import SelectorButtons from "../../components/SelectorButtons";
import { useTasks } from "../../context/TaskContext";

const generateDays = () => {
  const days = [];
  for (let i = 1; i <= 30; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);
    date.setHours(0, 0, 0, 0);
    days.push(date);
  }
  return days;
};

const formatShortDay = (date) => {
  const wd = date.toLocaleDateString("fr-FR", { weekday: "short" });
  const d = date.getDate();
  return { wd: wd.charAt(0).toUpperCase() + wd.slice(1, 3), d };
};

const formatLongDay = (date) => {
  const str = date.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  return str.charAt(0).toUpperCase() + str.slice(1);
};

const formatTimeInput = (value) => {
  const digits = value.replace(/\D/g, "");
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}:${digits.slice(2, 4)}`;
};

const isValidTime = (time) => /^([01]\d|2[0-3]):([0-5]\d)$/.test(time);

export default function AddTask({ navigation }) {
  const DAYS = useMemo(() => generateDays(), []);

  const [name, setName] = useState("");
  const [point, setPoint] = useState(5);
  const [selectedDay, setSelectedDay] = useState(DAYS[0]);
  const [heureDebut, setHeureDebut] = useState("");
  const [heureFin, setHeureFin] = useState("");
  const [erreur, setErreur] = useState("");
  const { AddTask, token } = useTasks();
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!token) navigation.replace("Authentification");
  }, [token]);

  const showError = (msg) => {
    setErreur(msg);
    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.delay(3000),
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start(() => setErreur(""));
  };

  const addTask = async () => {
    if (name === "") {
      showError("Le nom de la tâche est obligatoire.");
      return;
    }
    if (name.length > 20) {
      showError("Le nom de la tâche ne peut pas dépasser 20 caractères.");
      return;
    }
    if (!isValidTime(heureDebut)) {
      showError("Heure de début invalide (format HH:MM).");
      return;
    }
    if (!isValidTime(heureFin)) {
      showError("Heure de fin invalide (format HH:MM).");
      return;
    }
    if (heureDebut >= heureFin) {
      showError("L'heure de fin doit être après l'heure de début.");
      return;
    }

    const [hD, mD] = heureDebut.split(":").map(Number);
    const [hF, mF] = heureFin.split(":").map(Number);

    const debutISO = new Date(selectedDay);
    debutISO.setUTCHours(hD, mD, 0, 0);

    const finISO = new Date(selectedDay);
    finISO.setUTCHours(hF, mF, 0, 0);

    const res = await AddTask(
      name,
      point,
      debutISO.toISOString(),
      finISO.toISOString(),
    );

    if (!res.result) {
      showError(res.msg);
      return;
    }

    navigation.navigate("Tabs");
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={{ flex: 1 }}>
        <View style={styles.header}>
          <Pressable
            onPress={() => navigation.navigate("Tabs")}
            style={({ pressed }) => [
              styles.bouton_retour,
              { backgroundColor: pressed ? "#b0a9f4" : "#9992e5" },
            ]}
          >
            <Text style={{ color: "white", fontSize: 25 }}>{"<"}</Text>
          </Pressable>
          <Text style={styles.title}>Nouvelle tâche</Text>
          <View style={{ height: 40, width: 40 }} />
        </View>

        <ScrollView
          contentContainerStyle={styles.body}
          keyboardShouldPersistTaps="handled"
        >
          {/* Nom */}
          <View>
            <Text style={styles.subtitle}>Nom de la tâche</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: Faire la lessive..."
              onChangeText={(e) => {
                setName(e);
                setErreur("");
              }}
              value={name}
              maxLength={20}
            />
          </View>

          {/* Sélecteur de jour */}
          <View>
            <Text style={styles.subtitle}>Jour</Text>
            <Text style={styles.selectedDayLabel}>
              {formatLongDay(selectedDay)}
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.daysScroll}
            >
              {DAYS.map((day, i) => {
                const { wd, d } = formatShortDay(day);
                const isSelected =
                  day.toDateString() === selectedDay.toDateString();
                return (
                  <Pressable
                    key={i}
                    onPress={() => setSelectedDay(day)}
                    style={[
                      styles.dayPill,
                      isSelected && styles.dayPillSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.dayWd,
                        isSelected && styles.dayTextSelected,
                      ]}
                    >
                      {wd}
                    </Text>
                    <Text
                      style={[
                        styles.dayD,
                        isSelected && styles.dayTextSelected,
                      ]}
                    >
                      {d}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          {/* Heures */}
          <View style={styles.hoursRow}>
            <View style={styles.hourBlock}>
              <Text style={styles.subtitle}>Début</Text>
              <TextInput
                style={styles.input}
                placeholder="08:00"
                keyboardType="numeric"
                maxLength={5}
                value={heureDebut}
                onChangeText={(v) => {
                  setHeureDebut(formatTimeInput(v));
                  setErreur("");
                }}
              />
            </View>
            <View style={styles.hourSeparator}>
              <Text style={styles.hourArrow}>→</Text>
            </View>
            <View style={styles.hourBlock}>
              <Text style={styles.subtitle}>Fin</Text>
              <TextInput
                style={styles.input}
                placeholder="09:00"
                keyboardType="numeric"
                maxLength={5}
                value={heureFin}
                onChangeText={(v) => {
                  setHeureFin(formatTimeInput(v));
                  setErreur("");
                }}
              />
            </View>
          </View>

          {/* Points */}
          <View>
            <Text style={styles.subtitle}>Points attribués</Text>
            <SelectorButtons onChange={setPoint} value={point} />
          </View>

          {/* Bouton ajouter */}
          <Pressable
            onPress={addTask}
            style={({ pressed }) => [
              styles.bouton_add_task,
              { backgroundColor: pressed ? "#bbb8b8" : "#ffffff" },
            ]}
          >
            <Text style={styles.bouton_text}>Ajouter la tâche</Text>
          </Pressable>
        </ScrollView>

        {/* Toast erreur */}
        {erreur ? (
          <Animated.View style={[styles.toast, { opacity: fadeAnim }]}>
            <Text style={styles.toastText}>⚠️ {erreur}</Text>
          </Animated.View>
        ) : null}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 150,
    backgroundColor: "#7F77DD",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-evenly",
  },
  title: {
    paddingTop: 30,
    fontSize: 30,
    fontWeight: "500",
    color: "white",
  },
  bouton_retour: {
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 25,
    height: 40,
    width: 40,
  },
  body: {
    padding: 30,
    gap: 24,
    paddingBottom: 50,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: "500",
    marginBottom: 8,
    color: "#2d2a4a",
  },
  selectedDayLabel: {
    fontSize: 13,
    color: "#7F77DD",
    fontWeight: "600",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "white",
    borderColor: "#e7e6e5",
    borderWidth: 1,
    borderRadius: 8,
    paddingLeft: 10,
    paddingVertical: 10,
    fontSize: 17,
  },
  daysScroll: {
    gap: 8,
    paddingVertical: 4,
  },
  dayPill: {
    width: 46,
    paddingVertical: 8,
    borderRadius: 12,
    alignItems: "center",
    backgroundColor: "#eeedfe",
  },
  dayPillSelected: {
    backgroundColor: "#7F77DD",
  },
  dayWd: {
    fontSize: 11,
    color: "#7F77DD",
    fontWeight: "500",
    marginBottom: 2,
  },
  dayD: {
    fontSize: 16,
    fontWeight: "600",
    color: "#7F77DD",
  },
  dayTextSelected: {
    color: "white",
  },
  hoursRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
  },
  hourBlock: {
    flex: 1,
  },
  hourSeparator: {
    paddingBottom: 12,
  },
  hourArrow: {
    fontSize: 20,
    color: "#9e99b5",
  },
  bouton_text: {
    fontSize: 17,
    fontWeight: "500",
  },
  bouton_add_task: {
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#e7e6e5",
    borderRadius: 8,
    padding: 12,
    backgroundColor: "white",
  },
  toast: {
    position: "absolute",
    bottom: 30,
    left: 20,
    right: 20,
    backgroundColor: "#FCEBEB",
    borderWidth: 1,
    borderColor: "#F09595",
    borderRadius: 12,
    padding: 12,
    zIndex: 99,
    alignItems: "center",
  },
  toastText: {
    color: "#A32D2D",
    fontSize: 14,
    fontWeight: "500",
    textAlign: "center",
  },
});
