import {
  Pressable,
  StyleSheet,
  View,
  Text,
  Animated /* Animated : animations mess err */,
} from "react-native";
import DayCalendar from "../../components/DayCalendar";
import { useEffect, useState, useRef } from "react";
import { useTasks } from "../../context/TaskContext";

export default function HomeScreen({ navigation }) {
  const { taches, token, prenom } = useTasks();
  const [errorMsg, setErrorMsg] = useState("");
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!token) navigation.replace("Authentification");
  }, [token]);

  const showError = (msg) => {
    setErrorMsg(msg);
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
    ]).start(() => setErrorMsg(""));
  };

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.header}>
        <Text style={styles.title}>
          Bonjour {prenom?.[0]?.toUpperCase() + prenom?.slice(1)} 👋
        </Text>
      </View>

      <Pressable
        onPress={() => navigation.navigate("AddTask")}
        style={({ pressed }) => [
          styles.nouvelle_tache,
          { backgroundColor: pressed ? "#463ea3" : "#534ab7" },
        ]}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <View style={styles.bouton_plus}>
            <Text style={{ color: "white", fontSize: 20 }}>+</Text>
          </View>
          <View>
            <Text style={{ color: "white", fontSize: 18 }}>
              Ajouter une tâche
            </Text>
            <Text style={{ color: "#a8a4d0", fontSize: 14 }}>
              Gagne des points en faisant tes{"\n"}tâches
            </Text>
          </View>
        </View>
        <Text style={{ color: "#a8a4d0", fontSize: 15 }}>{">"}</Text>
      </Pressable>

      {/* Calendrier : place les tâches du contexte par heure */}
      {/* Calendrier */}
      <View style={{ flex: 1 }}>
        <DayCalendar taches={taches} onError={showError} />
      </View>

      {/* Toast erreur */}
      {errorMsg ? (
        <Animated.View style={[styles.toast, { opacity: fadeAnim }]}>
          <Text style={styles.toastText}>⚠️ {errorMsg}</Text>
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 150,
    backgroundColor: "#7F77DD",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    paddingTop: 30,
    fontSize: 30,
    fontWeight: "500",
    color: "white",
  },
  nouvelle_tache: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginLeft: 25,
    marginRight: 25,
    marginTop: -11,
    padding: 15,
    borderRadius: 20,
  },
  bouton_plus: {
    backgroundColor: "#6d65c2",
    width: 30,
    height: 30,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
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
