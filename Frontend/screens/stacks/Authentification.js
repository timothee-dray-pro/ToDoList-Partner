import { StyleSheet, View } from "react-native";
import TitleBar from "../../components/TitleBar";
import { useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useTasks } from "../../context/TaskContext";
import { useToast } from "../../context/ToastContext";
import { COLORS, RADIUS, SPACING, AppText, Button } from "../../components/ui";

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
          <AppText style={styles.emojiChar}>👩‍❤️‍👨</AppText>
        </View>

        <AppText variant="title" onDark style={styles.appName}>
          Duolist
        </AppText>

        <View style={styles.tagline}>
          <AppText variant="body" onDark style={styles.taglineText}>
            Organisez vos tâches, gagnez des points, récoltez des récompenses.
          </AppText>
        </View>
      </View>

      <View style={styles.body}>
        <Button
          label="Se connecter"
          onPress={() => navigation.push("Signin")}
          variant="primary"
          style={styles.button}
        />

        <TitleBar>
          <AppText variant="caption">Ou</AppText>
        </TitleBar>

        <Button
          label="Créer un compte"
          onPress={() => navigation.push("Signup")}
          variant="secondary"
          style={styles.button}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    width: "100%",
    height: 328,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.md,
  },
  emoji: {
    backgroundColor: COLORS.primaryDark,
    borderRadius: RADIUS.round,
    height: 90,
    width: 90,
    alignItems: "center",
    justifyContent: "center",
  },
  emojiChar: {
    fontSize: 40,
  },
  appName: {
    fontSize: 35,
  },
  tagline: {
    width: "60%",
  },
  taglineText: {
    textAlign: "center",
  },
  body: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: SPACING.xl,
    borderTopRightRadius: SPACING.xl,
    marginTop: -38,
    paddingTop: 170,
    paddingHorizontal: SPACING.xl,
    alignItems: "center",
    gap: SPACING.lg,
    flex: 1,
  },
  button: {
    width: "100%",
  },
});
