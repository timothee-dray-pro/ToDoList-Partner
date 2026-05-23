import { Pressable, StyleSheet, View, Text, ScrollView } from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import Recompense from '../../components/Recompense';
import { useTasks } from '../../context/TaskContext';

export default function RecompenseScreen() {
    const {taches, points, AddTask, UpdateTask, DeleteTaskById, AddPoints} = useTasks();
    return(
        <View>
            <View style={styles.header}>
                <View>
                    <Text style={styles.title}>
                        Récompenses
                    </Text>
                    <Text style={{color: "#e1dfdf"}}>
                        Échanges tes points gagnés
                    </Text>
                </View>
            </View>
            <View style={styles.banner}>
                <View style={styles.icon}>
                    <FontAwesome name={"star"} size={30} color={"white"}/>
                </View>
                
                <View>
                    <Text style={{color: "white", fontWeight: 800, fontSize: 30}}>{points ? points : 0}</Text>
                    <Text style={{color:"#a8a4d0", fontSize:15}}>points gagnés</Text>
                </View>
            </View>

            <ScrollView style={{marginTop: 30, marginLeft: 25, marginRight: 25}}>
                <Recompense emoji="🎬" title="Soirée cinéma" points={200} />
                <Recompense emoji="🎬" title="Soirée cinéma" points={200} />
                <Recompense emoji="🎬" title="Soirée cinéma" points={200} />
                <Recompense emoji="🎬" title="Soirée cinéma" points={200} />
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    header: {
        height: 150,
        backgroundColor: '#7F77DD',
        alignItems: "center",
        justifyContent: "space-evenly",
    },

    title: {
        paddingTop: 30,
        fontSize: 30,
        fontWeight: '500',
        color: 'white',
    },

    banner: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,

        marginLeft: 25,
        marginRight: 25,
        marginTop: -11,
        padding: 15,

        borderRadius: 20,

        backgroundColor: "#534ab7",
    },

    icon: {
        backgroundColor: "#6d65c2",
        width: 50,
        height: 50,
        borderRadius: 50,
        alignItems: "center",
        justifyContent: "center",
    }
})