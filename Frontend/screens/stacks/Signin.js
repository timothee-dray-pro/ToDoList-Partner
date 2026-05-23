import { useState } from 'react';
import { Pressable, StyleSheet, View, Text, ScrollView, TextInput } from 'react-native';
import { useTasks } from '../../context/TaskContext';

const url = process.env.EXPO_PUBLIC_URL_BACKEND;

export default function Signin ({ navigation }) {
    const {UpdateToken} = useTasks();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const SigninRequest = async () => {
        try {
            const res = await fetch(`${url}/user/signin`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    mail: email,
                    password: password,
                }),
            });

            const data = await res.json();

            if (data.result) {
                UpdateToken(data.token);

                navigation.replace("Home");

                console.log("Connexion réussie");
            } else {
                console.log(data.error);
            }

        } catch (err) {
            console.log(err);
        }
    };

    return (
        <View style={{flex: 1}}>
            <View style={styles.header}>
                <Pressable onPress={() => navigation.goBack()}>
                    <Text style={{color:'#dddbf6'}}>{"< Retour"}</Text>
                </Pressable>
                <Text style={styles.title}>
                    Bon retour 👋
                </Text>
                <Text style={{color:'#dddbf6'}}>Connecte-toi pour retrouver tes tâches</Text>
            </View>

            <View style={styles.body}>
                <View>
                    <Text style={styles.text}>Email</Text>
                    <TextInput
                        value={email}
                        onChangeText={(value) => setEmail(value)}
                        style={styles.input}
                        placeholder='ton@email.com'
                    />
                </View>

                <View>
                    <Text style={styles.text}>Mot de passe</Text>
                    <TextInput
                        value={password}
                        onChangeText={(value) => setPassword(value)}
                        style={styles.input}
                        secureTextEntry={true}
                        placeholder='••••••••'
                    />
                </View>

                <View style={{flexDirection: "row", justifyContent: "flex-end"}}>
                    <Text style={{color: "#8b83df", fontWeight: 600}}>Mot de passe oublié ?</Text>
                </View>

                <Pressable onPress={SigninRequest} style={({ pressed }) => [
                    styles.bouton,
                    {
                        backgroundColor: pressed ? "#bbb8b8" : "#ffffff",
                    }
                    ]}
                >
                    <Text style={{fontSize: 20, fontWeight:700}}>Se connecter</Text>
                </Pressable>
                
                <View style={{flexDirection: "row", justifyContent: "center"}}>
                    <Text>Pas encore de compte ? </Text>
                    <Pressable onPress={() => navigation.push('Signup')}>
                        <Text style={{color: "#8b83df", fontWeight: 600}}>S'inscrire</Text>
                    </Pressable>
                </View>
            </View>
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
        margin: 30,
        justifyContent: "center",
        flex: 1,
        gap: 20,
    },

    input: {
        backgroundColor: "white",
        borderWidth: 1,
        borderColor: "#cfcfcd",
        borderRadius: 12,
        padding: 15,
        height: 55,
        fontSize: 20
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
        fontWeight: 600,
    },
})