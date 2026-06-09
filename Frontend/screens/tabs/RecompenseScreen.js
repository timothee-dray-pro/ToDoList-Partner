import { Pressable, StyleSheet, View, Text, ScrollView } from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import Recompense from '../../components/Recompense';
import { useTasks } from '../../context/TaskContext';
import { useEffect } from 'react';

// Rajoute des espaces dans mes nombres, 2000000 -> "2 000 000"
function formatNumber(n) {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

export default function RecompenseScreen({ navigation }) {
    const {points, token, rewardPartenaire, havePartenaire} = useTasks();

    useEffect(() => {
        if (!token) navigation.replace("Authentification");
      }, [token])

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
                    <Text style={{color: "white", fontWeight: 800, fontSize: 30}}>{points ? formatNumber(points) : 0}</Text>
                    <Text style={{color:"#a8a4d0", fontSize:15}}>points gagnés</Text>
                </View>
            </View>

            <ScrollView style={{ marginTop: 30, marginHorizontal: 25 }}>
                {havePartenaire ? (
                    rewardPartenaire.map((r) => (
                        <Recompense
                            key={r._id ?? r.id}
                            emoji={r.emoji}
                            title={r.name}
                            point={r.points}
                        />
                    ))
                ) : (
                    <Text style={{ textAlign: "center", marginTop: 20 }}>
                        Pas de partenaire
                    </Text>
                )}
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