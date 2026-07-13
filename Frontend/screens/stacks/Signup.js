import { Pressable, StyleSheet, View, Text, TextInput } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { useTasks } from "../../context/TaskContext";
import { useToast } from "../../context/ToastContext";
import { useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const url = process.env.EXPO_PUBLIC_URL_BACKEND;

export default function Signup({ navigation }) {
  const { UpdateToken } = useTasks();
  const { showToast } = useToast();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const SignupRequest = async () => {
    // Vérification champs vides
    if (
      !name.trim() ||
      !email.trim() ||
      !password.trim() ||
      !confirmPassword.trim()
    ) {
      showToast("Tous les champs sont obligatoires.");
      return;
    }

    // Limites de caractères
    if (name.length > 30) {
      showToast("Le prénom ne peut pas dépasser 30 caractères.");
      return;
    }
    if (email.length > 100) {
      showToast("L'email ne peut pas dépasser 100 caractères.");
      return;
    }

    // Format email basique
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showToast("L'adresse email n'est pas valide.");
      return;
    }

    // Normes mot de passe
    if (password.length < 8) {
      showToast("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    if (password.length > 64) {
      showToast("Le mot de passe ne peut pas dépasser 64 caractères.");
      return;
    }
    if (!/[A-Z]/.test(password)) {
      showToast("Le mot de passe doit contenir au moins une majuscule.");
      return;
    }
    if (!/[0-9]/.test(password)) {
      showToast("Le mot de passe doit contenir au moins un chiffre.");
      return;
    }
    if (!/[!@#$%^&*(),.?":{}|<>_\-\\/[\]`~]/.test(password)) {
      showToast("Le mot de passe doit contenir au moins un caractère spécial.");
      return;
    }

    // Confirmation mot de passe
    if (password !== confirmPassword) {
      showToast("Les mots de passe ne correspondent pas.");
      return;
    }

    try {
      const res = await fetch(`${url}/user/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          mail: email.trim(),
          password,
        }),
      });

      const data = await res.json();

      if (data.result) {
        await UpdateToken(data.token);
        await AsyncStorage.setItem("token", data.token);
        navigation.replace("Tabs");
      } else {
        // Messages d'erreur de l'API traduits
        if (data.error === "User already exists") {
          showToast("Un compte existe déjà avec cet email.");
        } else if (data.error === "Missing fields") {
          showToast("Tous les champs sont obligatoires.");
        } else {
          showToast("Une erreur est survenue, réessaie plus tard.");
        }
      }
    } catch (err) {
      showToast("Impossible de contacter le serveur, vérifie ta connexion.");
    }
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
            maxLength={30}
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
            maxLength={100}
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
          onPress={SignupRequest}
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
