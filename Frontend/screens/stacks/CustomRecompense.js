import { Pressable, StyleSheet, View, Text, ScrollView, TextInput } from 'react-native';
import Selector from '../../components/Selector';
import { useEffect, useState } from 'react';
import Recompense from '../../components/Recompense';
import { useTasks } from '../../context/TaskContext';

export default function ({ navigation }) {
    const {token, prenomPartenaire, reward, AddReward, EditReward} = useTasks();

    const [edit, setEdit] = useState(false);
    const [idToUpdate, setIdToUpdate] = useState("");
    const [newName, setNewName] = useState("");
    const [emoji, setEmoji] = useState("🎬");
    const [pointRecompense, setPointRecompense] = useState(50);

    const Ajouter = async () => {
        await AddReward(newName, emoji, pointRecompense);
        setNewName("");
        setEmoji("🎬");
        setPointRecompense(50);
    }

    const Modifier = async () => {
        await EditReward(idToUpdate, newName, emoji, pointRecompense);
        setIdToUpdate("");
        setEdit(false);
        setNewName("");
        setEmoji("🎬");
        setPointRecompense(50);
    }

    useEffect(() => {
        if (!token) navigation.replace("Authentification");
    }, [token])

    return (
        <View style={{flex: 1,}}>
            <View style={styles.header}>
                <Pressable onPress={() => navigation.goBack()}>
                    <Text style={{color:'#dddbf6'}}>{"< Profil"}</Text>
                </Pressable>
                <Text style={styles.title}>
                    Mes récompenses
                </Text>
                <Text style={{color:'#dddbf6'}}>Définies pour {prenomPartenaire}</Text>
            </View>

            <ScrollView style={styles.body} contentContainerStyle={{paddingBottom: 50}}>
                <View style={styles.categorie}>
                    <Text style={styles.subtitle}>{edit ? "MODIFIER" : "AJOUTER"} UNE RÉCOMPENSE</Text>
                    <View style={styles.contenair}>
                        <View style={styles.champ}>
                            <Text style={styles.subtitle}>NOM</Text>
                            <TextInput value={newName} onChangeText={(e) => setNewName(e)} style={styles.input} placeholder='Entrez le nom de la récompense'/>
                        </View>
                        
                        <View style={styles.champ}>
                            <Text style={styles.subtitle}>EMOJI</Text>
                            <Selector onChange={setEmoji} valueDeparture={emoji} values={["🎬", "🍕", "🎲", "🧖‍♀️", "✈️", "🎁", "🍫"]} add={true}/>
                        </View>

                        <View style={styles.champ}>
                            <Text style={styles.subtitle}>POINTS REQUIS</Text>
                            <Selector onChange={setPointRecompense} valueDeparture={pointRecompense} values={[50, 100, 200, 300, 500]} add={true}/>
                        </View>
                        <Pressable onPress={edit ? Modifier : Ajouter} style={({ pressed }) => [
                            styles.bouton,
                            {
                                backgroundColor: pressed ? "#bbb8b8" : "#ffffff",
                            }
                            ]}
                        >
                            <Text style={{fontSize: 17, fontWeight:600}}>{edit ? "Modifier" : "+ Ajouter"}</Text>
                        </Pressable>
                    </View>
                </View>

                <View style={styles.categorie}>
                    <View style={{flexDirection: "row",}}>
                        <Text style={styles.subtitle}>LISTE ACTUELLE </Text><Text style={styles.numberSubtitle}>{reward.length}</Text>
                    </View>
                        {
                            reward.map((r, index) => <Recompense key={index} emoji={r.emoji} id={r.id} title={r.name} point={r.points} custom={true} edit={{setEmoji:setEmoji, setPointRecompense:setPointRecompense, setEdit:setEdit, setName:setNewName, setId:setIdToUpdate}}/>)
                        }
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