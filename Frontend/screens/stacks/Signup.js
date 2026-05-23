import { Pressable, StyleSheet, View, Text, ScrollView, TextInput } from 'react-native';

export default function Signup ({ navigation }) {
    return (
        <View style={{flex: 1}}>
            <View style={styles.header}>
                <Pressable onPress={() => navigation.goBack()}>
                    <Text style={{color:'#dddbf6'}}>{"< Retour"}</Text>
                </Pressable>
                <Text style={styles.title}>
                    Créer un compte
                </Text>
                <Text style={{color:'#dddbf6'}}>Rejoins ton partenaire sur Duolist</Text>
            </View>

            <View style={styles.body}>
                <View>
                    <Text style={styles.text}>Prénom</Text>
                    <TextInput
                        style={styles.input}
                        placeholder='Léa'
                    />
                </View>

                <View>
                    <Text style={styles.text}>Email</Text>
                    <TextInput
                        style={styles.input}
                        placeholder='ton@email.com'
                    />
                </View>

                <View>
                    <Text style={styles.text}>Mot de passe</Text>
                    <TextInput
                        style={styles.input}
                        secureTextEntry={true}
                        placeholder='••••••••'
                    />
                </View>

                <View>
                    <Text style={styles.text}>Confirmer votre mot de passe</Text>
                    <TextInput
                        style={styles.input}
                        secureTextEntry={true}
                        placeholder='••••••••'
                    />
                </View>

                <Pressable style={({ pressed }) => [
                    styles.bouton,
                    {
                        backgroundColor: pressed ? "#bbb8b8" : "#ffffff",
                    }
                    ]}
                >
                    <Text style={{fontSize: 20, fontWeight:700}}>Créer mon compte</Text>
                </Pressable>
                
                <View style={{flexDirection: "row", justifyContent: "center"}}>
                    <Text>Déjà un compte ? </Text>
                    <Pressable onPress={() => navigation.push('Signin')}>
                        <Text style={{color: "#8b83df", fontWeight: 600}}>Se connecter</Text>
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