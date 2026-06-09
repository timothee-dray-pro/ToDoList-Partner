import { useState } from 'react';
import { Pressable, StyleSheet, View, Text, TextInput } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useTasks } from '../../context/TaskContext';

const url = process.env.EXPO_PUBLIC_URL_BACKEND;

export default function Signin ({ navigation }) {
    const {UpdateToken} = useTasks();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const SigninRequest = async () => {
        setError("");

        // Vérification champs vides
        if (!email.trim() || !password.trim()) {
            setError("Tous les champs sont obligatoires.");
            return;
        }

        try {
            const res = await fetch(`${url}/user/signin`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    mail: email,
                    password,
                }),
            });

            const data = await res.json();

            if (data.result) {
                await UpdateToken(data.token);
                navigation.replace("Tabs");
            } else {
                if (data.error === "Missing fields") {
                    setError("Tous les champs sont obligatoires.");
                } else if (data.error === "User not found") {
                    setError("Aucun compte trouvé avec cet email.");
                } else if (data.error === "Wrong password") {
                    setError("Mot de passe incorrect.");
                } else {
                    setError("Une erreur est survenue, réessaie plus tard.");
                }
            }

        } catch (err) {
            setError("Impossible de contacter le serveur, vérifie ta connexion.");
        }
    };

    return (
        <View style={{flex: 1}}>
            <View style={styles.header}>
                <Pressable onPress={() => navigation.goBack()}>
                    <Text style={{color:'#dddbf6'}}>{"< Retour"}</Text>
                </Pressable>
                <Text style={styles.title}>Bon retour 👋</Text>
                <Text style={{color:'#dddbf6'}}>Connecte-toi pour retrouver tes tâches</Text>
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
                        onChangeText={(v) => { setEmail(v); setError(""); }}
                        style={styles.input}
                        placeholder='ton@email.com'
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
                        onChangeText={(v) => { setPassword(v); setError(""); }}
                        style={styles.input}
                        secureTextEntry={true}
                        placeholder='••••••••'
                        autoCapitalize="none"
                        autoCorrect={false}
                        maxLength={64}
                    />
                </View>

                <View style={{flexDirection: "row", justifyContent: "flex-end"}}>
                    <Text style={{color: "#8b83df", fontWeight: '600'}}>Mot de passe oublié ?</Text>
                </View>

                {error ? (
                    <Text style={styles.errorText}>{error}</Text>
                ) : null}

                <Pressable onPress={SigninRequest} style={({ pressed }) => [
                    styles.bouton,
                    { backgroundColor: pressed ? "#bbb8b8" : "#ffffff" }
                ]}>
                    <Text style={{fontSize: 20, fontWeight: '700'}}>Se connecter</Text>
                </Pressable>

                <View style={{flexDirection: "row", justifyContent: "center"}}>
                    <Text>Pas encore de compte ? </Text>
                    <Pressable onPress={() => navigation.push('Signup')}>
                        <Text style={{color: "#8b83df", fontWeight: '600'}}>S'inscrire</Text>
                    </Pressable>
                </View>
            </KeyboardAwareScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    header: {
        height: 150,
        backgroundColor: '#7F77DD',
        paddingLeft: 30,
        paddingBottom: 20,
        justifyContent: "flex-end",
    },
    title: {
        fontSize: 30,
        fontWeight: '500',
        color: 'white',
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
        fontWeight: '600',
    },
    errorText: {
        color: "#E24B4A",
        fontSize: 14,
        textAlign: "center",
    },
});