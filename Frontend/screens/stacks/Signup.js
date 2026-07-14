import { Pressable, StyleSheet, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { useTasks } from "../../context/TaskContext";
import { useToast } from "../../context/ToastContext";
import { useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiRequest, ENDPOINTS } from "../../services/taskApi";
import {
  isValidEmail,
  getPasswordError,
  MOT_DE_PASSE_LONGUEUR_MAX,
} from "../../utils/validators";
import {
  COLORS,
  SPACING,
  AppText,
  Button,
  TextField,
  ScreenHeader,
} from "../../components/ui";

const NOM_LONGUEUR_MAX = 30;
const EMAIL_LONGUEUR_MAX = 100;

// Regroupe toutes les vérifications du formulaire d'inscription.
// Renvoie un message d'erreur (string) si un champ est invalide, sinon null.
const validateSignupForm = ({ name, email, password, confirmPassword }) => {
  if (
    !name.trim() ||
    !email.trim() ||
    !password.trim() ||
    !confirmPassword.trim()
  ) {
    return "Tous les champs sont obligatoires.";
  }
  if (name.length > NOM_LONGUEUR_MAX) {
    return `Le prénom ne peut pas dépasser ${NOM_LONGUEUR_MAX} caractères.`;
  }
  if (email.length > EMAIL_LONGUEUR_MAX) {
    return `L'email ne peut pas dépasser ${EMAIL_LONGUEUR_MAX} caractères.`;
  }
  if (!isValidEmail(email)) {
    return "L'adresse email n'est pas valide.";
  }

  const erreurMotDePasse = getPasswordError(password);
  if (erreurMotDePasse) return erreurMotDePasse;

  if (password !== confirmPassword) {
    return "Les mots de passe ne correspondent pas.";
  }

  return null;
};

export default function Signup({ navigation }) {
  const { updateToken } = useTasks();
  const { showToast } = useToast();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const signupRequest = async () => {
    const erreur = validateSignupForm({
      name,
      email,
      password,
      confirmPassword,
    });
    if (erreur) {
      showToast(erreur);
      return;
    }

    setIsLoading(true);

    // Pas de token à ce stade : signup est une route publique
    const res = await apiRequest("POST", ENDPOINTS.signup, "", {
      name: name.trim(),
      mail: email.trim(),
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
        title="Créer un compte"
        subtitle="Rejoins ton partenaire sur Duolist"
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
          label="Prénom"
          placeholder="Léa"
          value={name}
          onChangeText={setName}
          maxLength={NOM_LONGUEUR_MAX}
          autoCapitalize="words"
        />

        <TextField
          label="Email"
          placeholder="ton@email.com"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCorrect={false}
          autoCapitalize="none"
          maxLength={EMAIL_LONGUEUR_MAX}
        />

        <TextField
          label="Mot de passe"
          placeholder="••••••••"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          maxLength={MOT_DE_PASSE_LONGUEUR_MAX}
        />

        <TextField
          label="Confirmer votre mot de passe"
          placeholder="••••••••"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          maxLength={MOT_DE_PASSE_LONGUEUR_MAX}
        />

        <Button
          label="Créer mon compte"
          onPress={signupRequest}
          variant="primary"
          loading={isLoading}
        />

        <View style={styles.footer}>
          <AppText variant="body">Déjà un compte ? </AppText>
          <Pressable onPress={() => navigation.push("Signin")}>
            <AppText variant="body" style={styles.link}>
              Se connecter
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
    paddingTop: SPACING.xl,
    gap: SPACING.lg,
    paddingBottom: 60,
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
