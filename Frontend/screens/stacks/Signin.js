import { useState } from "react";
import { Pressable, StyleSheet, View, Text, TextInput } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { useTasks } from "../../context/TaskContext";
import { useToast } from "../../context/ToastContext";
import { postJSON } from "../../services/api";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Traduction des codes d'erreur renvoyés par l'API en messages lisibles
const MESSAGES_ERREUR_API = {
  "Missing fields": "Tous les champs sont obligatoires.",
  "User not found": "Aucun compte trouvé avec cet email.",
  "Wrong password": "Mot de passe incorrect.",
};

export default function Signin({ navigation }) {
  const { updateToken } = useTasks();
  const { showToast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const signinRequest = async () => {
    if (!email.trim() || !password.trim()) {
      showToast("Tous les champs sont obligatoires.");
      return;
    }

    const { networkError, data } = await postJSON("/user/signin", {
      mail: email,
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
        <Text style={styles.title}>Bon retour 👋</Text>
        <Text style={{ color: "#dddbf6" }}>
          Connecte-toi pour retrouver tes tâches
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
          <Text style={styles.text}>Email</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            style={styles.input}
            placeholder="ton@email.com"
            keyboardType="email-address"
            autoCorrect={false}
            autoCapitalize="none"
            maxLength={100}
          />
        </View>

        <View>
          <Text style={styles.text}>Mot de passe</Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            style={styles.input}
            secureTextEntry={true}
            placeholder="••••••••"
            autoCapitalize="none"
            autoCorrect={false}
            maxLength={64}
          />
        </View>

        <View style={{ flexDirection: "row", justifyContent: "flex-end" }}>
          <Text style={{ color: "#8b83df", fontWeight: "600" }}>
            Mot de passe oublié ?
          </Text>
        </View>

        <Pressable
          onPress={signinRequest}
          style={({ pressed }) => [
            styles.bouton,
            { backgroundColor: pressed ? "#bbb8b8" : "#ffffff" },
          ]}
        >
          <Text style={{ fontSize: 20, fontWeight: "700" }}>Se connecter</Text>
        </Pressable>

        <View style={{ flexDirection: "row", justifyContent: "center" }}>
          <Text>Pas encore de compte ? </Text>
          <Pressable onPress={() => navigation.push("Signup")}>
            <Text style={{ color: "#8b83df", fontWeight: "600" }}>
              S'inscrire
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
    marginTop: "30%",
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
