import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { useTasks } from "../../context/TaskContext";
import { useToast } from "../../context/ToastContext";
import { apiRequest, ENDPOINTS } from "../../services/taskApi";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  COLORS,
  SPACING,
  AppText,
  Button,
  TextField,
  ScreenHeader,
} from "../../components/ui";

const EMAIL_LONGUEUR_MAX = 100;
const MOT_DE_PASSE_LONGUEUR_MAX = 64;

export default function Signin({ navigation }) {
  const { updateToken } = useTasks();
  const { showToast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const signinRequest = async () => {
    if (!email.trim() || !password.trim()) {
      showToast("Tous les champs sont obligatoires.");
      return;
    }

    setIsLoading(true);

    // Pas de token à ce stade : signin est une route publique
    const res = await apiRequest("POST", ENDPOINTS.signin, "", {
      mail: email,
      password,
    });

    setIsLoading(false);

    if (!res.result) {
      showToast(res.msg);
      return;
    }

    await updateToken(res.data.token);
    await AsyncStorage.setItem("token", res.data.token);
    navigation.replace("Tabs");
  };

  return (
    <View style={{ flex: 1 }}>
      <ScreenHeader
        title="Bon retour 👋"
        subtitle="Connecte-toi pour retrouver tes tâches"
        onBack={() => navigation.goBack()}
      />

      <KeyboardAwareScrollView
        contentContainerStyle={styles.body}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        enableOnAndroid={true}
        extraScrollHeight={20}
      >
        <TextField
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="ton@email.com"
          keyboardType="email-address"
          autoCorrect={false}
          autoCapitalize="none"
          maxLength={EMAIL_LONGUEUR_MAX}
        />

        <TextField
          label="Mot de passe"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholder="••••••••"
          autoCapitalize="none"
          autoCorrect={false}
          maxLength={MOT_DE_PASSE_LONGUEUR_MAX}
        />

        <View style={styles.forgotRow}>
          <AppText variant="label" style={styles.link}>
            Mot de passe oublié ?
          </AppText>
        </View>

        <Button
          label="Se connecter"
          onPress={signinRequest}
          variant="primary"
          loading={isLoading}
        />

        <View style={styles.footer}>
          <AppText variant="body">Pas encore de compte ? </AppText>
          <Pressable onPress={() => navigation.push("Signup")}>
            <AppText variant="body" style={styles.link}>
              S'inscrire
            </AppText>
          </Pressable>
        </View>
      </KeyboardAwareScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  body: {
    padding: SPACING.xl,
    paddingTop: 60,
    gap: SPACING.lg,
    paddingBottom: 60,
  },
  forgotRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
  },
  link: {
    color: COLORS.primary,
    fontWeight: "600",
  },
});
