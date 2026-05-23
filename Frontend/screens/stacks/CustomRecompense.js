import { Pressable, StyleSheet, View, Text, ScrollView, TextInput } from 'react-native';
import Selector from '../../components/Selector';
import { useState } from 'react';
import Recompense from '../../components/Recompense';

export default function ({ navigation }) {
    const [emoji, setEmoji] = useState("🎬");
    const [pointRecompense, setPointRecompense] = useState(50);

    return (
        <View style={{flex: 1,}}>
            <View style={styles.header}>
                <Pressable onPress={() => navigation.goBack()}>
                    <Text style={{color:'#dddbf6'}}>{"< Profil"}</Text>
                </Pressable>
                <Text style={styles.title}>
                    Mes récompenses
                </Text>
                <Text style={{color:'#dddbf6'}}>Définies pour Carmen</Text>
            </View>

            <ScrollView style={styles.body} contentContainerStyle={{paddingBottom: 50}}>
                <View style={styles.categorie}>
                    <Text style={styles.subtitle}>AJOUTER UNE RÉCOMPENSE</Text>
                    <View style={styles.contenair}>
                        <View style={styles.champ}>
                            <Text style={styles.subtitle}>NOM</Text>
                            <TextInput style={styles.input} placeholder='Entrez le nom de la récompense'/>
                        </View>
                        
                        <View style={styles.champ}>
                            <Text style={styles.subtitle}>EMOJI</Text>
                            <Selector onChange={setEmoji} valueDeparture={emoji} values={["🎬", "🍕", "🎲", "🧖‍♀️", "✈️", "🎁", "🍫"]} add={true}/>
                        </View>

                        <View style={styles.champ}>
                            <Text style={styles.subtitle}>POINTS REQUIS</Text>
                            <Selector onChange={setPointRecompense} valueDeparture={pointRecompense} values={[50, 100, 200, 300, 500]} add={true}/>
                        </View>
                        <Pressable style={({ pressed }) => [
                            styles.bouton,
                            {
                                backgroundColor: pressed ? "#bbb8b8" : "#ffffff",
                            }
                            ]}
                        >
                            <Text style={{fontSize: 17, fontWeight:600}}>+ Ajouter</Text>
                        </Pressable>
                    </View>
                </View>

                <View style={styles.categorie}>
                    <View style={{flexDirection: "row",}}>
                        <Text style={styles.subtitle}>LISTE ACTUELLE </Text><Text style={styles.numberSubtitle}>4</Text>
                    </View>
                        <Recompense emoji={"🎬"} title={"Soirée cinéma"} points={200} custom={true}/>
                        <Recompense emoji={"🍕"} title={"Soirée restaurant"} points={200} custom={true}/>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    header: {
        height: 150,
        backgroundColor: '#7F77DD',
        paddingLeft: 30,
        paddingBottom: 30,

        justifyContent: "flex-end",
    },

    title: {
        fontSize: 30,
        fontWeight: '500',
        color: 'white',
        marginTop: 5,
    },

    body: {
        backgroundColor: "#f2f2f2",
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,

        padding: 30,
        marginTop: -19,
        marginBottom: 50,
        paddingBottom: 50,

        flex: 1,
    },

    categorie: {
        flexDirection: "column",
        gap: 10,
        marginBottom: 20,
    },

    subtitle: {
        color: "#50504d",
    },

    contenair: {
        borderWidth: 1,
        borderColor: "#e5e4e3",
        borderRadius: 15,
        backgroundColor: "white",
        padding: 25,
        gap: 20,
    },

    bouton: {
        alignItems: "center",
        justifyContent: "center",
        padding: 8,
        borderColor: "#d2d2d2",
        borderWidth: 1,
        borderRadius: 8,
    },

    input: {
        backgroundColor: "#f2f2f2",
        borderWidth: 1,
        borderColor: "#cfcfcd",
        borderRadius: 12,
        padding: 8,
        height: 41,
        fontSize: 12,
    },

    numberSubtitle: {
        backgroundColor: "#d6d3f5",
        color: "#57509a",
        borderRadius: 200,
        paddingLeft: 5,
        paddingRight: 5,
    },
})