import { Pressable, StyleSheet, View, Text } from "react-native";
import TitleBar from "../../components/TitleBar";
import { useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useTasks } from "../../context/TaskContext";
import { useToast } from "../../context/ToastContext";

export default function Authentification({ navigation }) {
  const { updateToken } = useTasks();
  const { showToast } = useToast();

  useEffect(() => {
    const checkToken = async () => {
      const token = await AsyncStorage.getItem("token");

      if (token) {
        const res = await updateToken(token);

        if (res && res.result === false) {
          showToast("Votre session a expiré, veuillez vous reconnecter.");
          return;
        }

        navigation.replace("Tabs");
      }
    };

    checkToken();
  }, []);

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.header}>
        <View style={styles.emoji}>
          <Text style={{ fontSize: 40 }}>👩‍❤️‍👨</Text>
        </View>
        <Text style={{ color: "white", fontSize: 35, fontWeight: 600 }}>
          Duolist
        </Text>
        <View style={styles.text}>
          <Text
            style={{ textAlign: "center", color: "#dddbf6", fontWeight: 500 }}
          >
            Organisez vos tâches, gagnes des points, récoltez des récompenses.
          </Text>
        </View>
      </View>
      <View style={styles.contenair}>
        <Pressable
          style={({ pressed }) => [
            styles.bouton,
            {
              backgroundColor: pressed ? "#bbb8b8" : "#ffffff",
            },
          ]}
          onPress={() => navigation.push("Signin")}
        >
          <Text style={{ fontSize: 20, fontWeight: 700 }}>Se connecter</Text>
        </Pressable>

        <TitleBar>
          <Text>Ou</Text>
        </TitleBar>

        <Pressable
          style={({ pressed }) => [
            styles.bouton,
            {
              backgroundColor: pressed ? "#bbb8b8" : "#ffffff",
            },
          ]}
          onPress={() => navigation.push("Signup")}
        >
          <Text style={{ fontSize: 20, fontWeight: 700 }}>Créer un compte</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    width: "100%",
    height: 328,
    backgroundColor: "#7F77DD",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  emoji: {
    backgroundColor: "#9992e4",
    borderRadius: 70,
    height: 90,
    width: 90,
    alignItems: "center",
    paddingTop: "3%",
  },

  text: {
    width: "50%",
  },

  contenair: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    marginTop: -38,
    paddingTop: 170,

    alignItems: "center",
    justifyContent: "center",
    gap: 20,
    flex: 1,
  },

  bouton: {
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
    width: "80%",
    borderColor: "#000",
    borderWidth: 1,
    borderRadius: 13,
  },
});
