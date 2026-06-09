import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View, Text, Linking, Platform} from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { useTasks } from '../context/TaskContext';

const couleurs = ["#fbeaf0", "#faefda", "#eeedff", "#e1f6ef", "#e6f1fb"];

const getRandomInt = (max) => {
    return Math.floor(Math.random() * max);
}

export default function Recompense ({ emoji, title, point, custom=false, id="", edit={}}) {
    const {AddPoints, DeleteReward} = useTasks();
    const [couleur] = useState(couleurs[getRandomInt(5)]);

    const ObtenirRecompense = async () => {
        AddPoints(0-point);
        console.log(await Linking.canOpenURL("sms:"));
        const message = `Je viens d'acheter la récompense ${title} !`;

        const url = Platform.select({
            ios: `sms:&body=${encodeURIComponent(message)}`,
            android: `sms:?body=${encodeURIComponent(message)}`
        });

        const supported = await Linking.canOpenURL("sms:");

        if (supported) {
            await Linking.openURL(url);
        }
    };

    return (
            custom ? 
                <View style={styles.body}>
                    <View style={styles.leftside}>
                        <View style={[styles.emoji, {backgroundColor: couleur}]}>
                            <Text style={{fontSize: 20}}>{emoji}</Text>
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.title}>{title}</Text>
                            <Text>{point} pts</Text>
                        </View>
                    </View>
                    <View style={{flexDirection: "row", gap: 5}}>
                        <Pressable onPress={() => {
                            edit.setEmoji(emoji);
                            edit.setPointRecompense(point);
                            edit.setEdit(true);
                            edit.setName(title);
                            edit.setId(id);
                        }} style={({ pressed }) => [
                            styles.custom_bouton,
                            {
                                backgroundColor: pressed ? "#bbb8b8" : "#ffffff"
                            }                    
                        ]}>
                            <FontAwesome name={"edit"} size={20} color={"#57509a"} />
                        </Pressable>
                        <Pressable onPress={() => {DeleteReward(id)}} style={({ pressed }) => [
                            styles.custom_bouton,
                            {
                                backgroundColor: pressed ? "#bbb8b8" : "#ffffff"
                            }                    
                        ]}>
                            <FontAwesome name={"trash"} size={20} color={"red"} />
                        </Pressable>
                    </View>
                </View>
            :
                <View style={styles.body}>
                    <View style={styles.leftside}>
                        <View style={[styles.emoji, {backgroundColor: couleur}]}>
                            <Text style={{fontSize: 20}}>{emoji}</Text>
                        </View>
                        <Text style={styles.title}>{title}</Text>
                    </View>

                    <View style={{alignItems: "center", gap: 10}}>
                        <Text style={styles.points}>
                            {point} pts
                        </Text>
                        <Pressable onPress={ObtenirRecompense} style={({ pressed }) => [
                            styles.bouton,
                            {
                                backgroundColor: pressed ? "#bbb8b8" : "#ffffff"
                            }                    
                        ]}>
                            <Text style={{fontSize: 18, fontWeight: 500}}>Obtenir</Text>
                        </Pressable>
                    </View>
                </View>
    );
}

const styles = StyleSheet.create({
    body: {
        margin: 5,
        padding: 15,

        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: "center",

        borderWidth: 1,
        borderColor: '#e4e4e4',
        borderRadius: 15,

        backgroundColor: "white",

        flex: 1,
    },

    leftside: {
        flexDirection: "row",
        alignItems: "center",
        gap: 20,
        flex: 1,
    },

    emoji: {
        alignItems: "center",
        justifyContent: "center",

        height: 50,
        width: 50,
        borderRadius: 14,

    },

    title: {
        fontSize: 18,
        fontWeight: 500,
        flexShrink: 1,
        flexWrap: "wrap",
    },

    points: {
        color: "#973052",
        fontSize: 18,
        fontWeight: 500,
    },

    bouton: {
        borderWidth: 1,
        borderColor: "#e3e3e3",

        borderRadius: 10,
        paddingLeft: 15,
        paddingRight: 15,
        paddingTop: 8,
        paddingBottom: 8,
    },

    custom_bouton: {
        borderColor: "#c6c6c6",
        borderWidth: 1,
        borderRadius: 10,
        justifyContent: "center",
        alignItems: "center",
        height: 40,
        width: 40,
    },
})