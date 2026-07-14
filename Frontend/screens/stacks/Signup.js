import { Pressable, StyleSheet, View, Text, TextInput } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { useTasks } from "../../context/TaskContext";
import { useToast } from "../../context/ToastContext";
import { useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { postJSON } from "../../services/api";
import { isValidEmail, getPasswordError } from "../../utils/validators";

const NOM_LONGUEUR_MAX = 30;
const EMAIL_LONGUEUR_MAX = 100;

const MESSAGES_ERREUR_API = {
  "User already exists": "Un compte existe déjà avec cet email.",
  "Missing fields": "Tous les champs sont obligatoires.",
};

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

    const { networkError, data } = await postJSON("/user/signup", {
      name: name.trim(),
      mail: email.trim(),
      password,
    });

    if (networkError) {
      showToast("Impossible de contacter le serveur, vérifie ta connexion.");
      return;
    }

    if (!data.result) {
      showToast(
        MESSAGES_ERREUR_API[data.error] ??
          "Une erreur est survenue, réessaie plus tard.",
      );
      return;
    }

    await updateToken(data.token);
    await AsyncStorage.setItem("token", data.token);
    navigation.replace("Tabs");
  };

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()}>
          <Text style={{ color: "#dddbf6" }}>{"< Retour"}</Text>
        </Pressable>
        <Text style={styles.title}>Créer un compte</Text>
        <Text style={{ color: "#dddbf6" }}>
          Rejoins ton partenaire sur Duolist
        </Text>
      </View>

      <KeyboardAwareScrollView
        contentContainerStyle={styles.body}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        enableOnAndroid={true}
        extraScrollHeight={20}
      >
        <View>
          <Text style={styles.text}>Prénom</Text>
          <TextInput
            style={styles.input}
            placeholder="Léa"
            value={name}
            onChangeText={setName}
            maxLength={NOM_LONGUEUR_MAX}
            autoCapitalize="words"
          />
        </View>

        <View>
          <Text style={styles.text}>Email</Text>
          <TextInput
            style={styles.input}
            placeholder="ton@email.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCorrect={false}
            autoCapitalize="none"
            maxLength={EMAIL_LONGUEUR_MAX}
          />
        </View>

        <View>
          <Text style={styles.text}>Mot de passe</Text>
          <TextInput
            style={styles.input}
            placeholder="••••••••"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={true}
            autoCapitalize="none"
            autoCorrect={false}
            maxLength={64}
          />
        </View>

        <View>
          <Text style={styles.text}>Confirmer votre mot de passe</Text>
          <TextInput
            style={styles.input}
            placeholder="••••••••"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry={true}
            autoCapitalize="none"
            autoCorrect={false}
            maxLength={64}
          />
        </View>

        <Pressable
          onPress={signupRequest}
          style={({ pressed }) => [
            styles.bouton,
            { backgroundColor: pressed ? "#bbb8b8" : "#ffffff" },
          ]}
        >
          <Text style={{ fontSize: 20, fontWeight: "700" }}>
            Créer mon compte
          </Text>
        </Pressable>

        <View style={{ flexDirection: "row", justifyContent: "center" }}>
          <Text>Déjà un compte ? </Text>
          <Pressable onPress={() => navigation.push("Signin")}>
            <Text style={{ color: "#8b83df", fontWeight: "600" }}>
              Se connecter
            </Text>
          </Pressable>
        </View>
      </KeyboardAwareScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 150,
    backgroundColor: "#7F77DD",
    paddingLeft: 30,
    paddingBottom: 20,
    justifyContent: "flex-end",
  },
  title: {
    fontSize: 30,
    fontWeight: "500",
    color: "white",
    marginTop: 15,
  },
  body: {
    marginTop: "8%",
    padding: 30,
    gap: 20,
    paddingBottom: 60,
  },
  input: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#cfcfcd",
    borderRadius: 12,
    padding: 15,
    height: 55,
    fontSize: 20,
  },
  bouton: {
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
    borderColor: "#000",
    borderWidth: 1,
    borderRadius: 13,
  },
  text: {
    fontSize: 20,
    fontWeight: "600",
  },
});
