import { Pressable, StyleSheet, View, Text, ScrollView } from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome';

export default function Profil ({ navigation }) {
    return (
        <View style={{flex: 1}}>
            <View style={styles.header}>
                <View style={styles.header_contenair}>
                    <View style={styles.pdp}>
                        <Text style={{color: "white", fontSize: 30}}>T</Text>
                    </View>
                    <View>
                        <Text style={{color: "white", fontSize: 20, fontWeight: 500}}>Timothée</Text>
                        <Text style={{color: "#e1dfdf"}}>tim@email.com</Text>
                    </View>
                </View>
            </View>
            <ScrollView style={styles.body} contentContainerStyle={{paddingBottom: 50}}>
                <View style={styles.categorie}>
                    <Text style={styles.subtitle}>MES INFORMATIONS</Text>
                    <View style={styles.contenair}>
                        <View style={[styles.champ, {borderBottomWidth: 1, borderColor: "#e5e4e3"}]}>
                            <View style={styles.left_side_champ}>
                                <View style={styles.emoji}>
                                    <Text style={styles.emoji_char}>✒️</Text>
                                </View>
                                <View>
                                    <Text style={styles.title_champ}>Prénom</Text>
                                    <Text>Timothée</Text>
                                </View>
                            </View>
                            
                            <Pressable>
                                <Text style={styles.modifier_bouton}>Modifier</Text>
                            </Pressable>
                        </View>

                        <View style={styles.champ}>
                            <View style={styles.left_side_champ}>
                                <View style={styles.emoji}>
                                    <Text style={styles.emoji_char}>＠</Text>
                                </View>
                                <View>
                                    <Text style={styles.title_champ}>Email</Text>
                                    <Text>tim@email.com</Text>
                                </View>
                            </View>

                            <Pressable>
                                <Text style={styles.modifier_bouton}>Modifier</Text>
                            </Pressable>
                        </View>

                        <View style={[styles.champ, {borderTopWidth: 1, borderColor: "#e5e4e3"}]}>
                            <View style={styles.left_side_champ}>
                                <View style={styles.emoji}>
                                    <Text style={styles.emoji_char}>🔒</Text>
                                </View>
                                <View>
                                    <Text style={styles.title_champ}>Mot de passe</Text>
                                    <Text>••••••••</Text>
                                </View>
                            </View>

                            <Pressable>
                                <Text style={styles.modifier_bouton}>Modifier</Text>
                            </Pressable>
                        </View>
                    </View>
                </View>

                <View style={styles.categorie}>
                    <Text style={styles.subtitle}>MON PARTENAIRE</Text>
                    <View style={[styles.contenair, {padding: 25, gap: 20}]}>
                        <View style={styles.partenaire_top_side}>
                            <View style={{flexDirection: "row", alignItems: "center", gap: 20}}>
                                <View style={styles.pdp_partenaire}>
                                    <Text style={styles.pdp_partenaire_char}>c</Text>
                                </View>
                                <View>
                                    <Text style={styles.title_champ}>Carmen</Text>
                                    <Text>carmen@email.com</Text>
                                </View>
                            </View>
                            
                            <View style={styles.lie}>
                                <Text style={{color:"#105546"}}>Lié ✔</Text>
                            </View>
                        </View>
                        <Pressable style={({ pressed }) => [
                            styles.bouton,
                            {
                                backgroundColor: pressed ? "#bbb8b8" : "#ffffff",
                            }
                            ]}
                        >
                            <Text style={{fontSize: 17, fontWeight:600}}>Changer de partenaire</Text>
                        </Pressable>
                    </View>
                </View>
                
                <Pressable style={({ pressed }) => [
                    styles.bouton,
                    {
                        backgroundColor: pressed ? "#bbb8b8" : "#ffffff",
                        justifyContent: "center",
                        alignItems: "center",
                        marginBottom: 20,
                    }
                    ]}
                    onPress={() => navigation.push("CustomRecompense")}
                >
                    <Text style={{fontSize: 17, fontWeight:600, textAlign: "center"}}>
                        <FontAwesome name={"star"}/>  Personnaliser mes{"\n"}récompenses
                    </Text>
                </Pressable>
                <Pressable>
                    
                </Pressable>

                <View style={styles.categorie}>
                    <Text style={styles.subtitle}>COMPTE</Text>
                    <Pressable style={({ pressed }) => [
                        styles.bouton,
                        {
                            backgroundColor: pressed ? "#bbb8b8" : "#ffffff",
                        }
                        ]}
                    >
                        <Text style={{fontSize: 17, fontWeight:600}}>Se déconnecter</Text>
                    </Pressable>
                </View>
                <View style={{height: 2}}></View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    header: {
        height: 150,
        backgroundColor: '#7F77DD',
        justifyContent: "flex-end",
        padding: 30,
    },

    header_contenair: {
        flexDirection: "row",
        alignItems: "center",
        gap: 25,
    },
    
    pdp: {
        backgroundColor: "#9992e4",
        height: 70,
        width: 70,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 60,
        borderWidth: 1,
        borderColor: "#b6b1eb"
    },

    body: {
        backgroundColor: "#f2f2f2",
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,

        padding: 30,
        marginTop: -19,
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
    },

    champ: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        padding: 25,
    },

    left_side_champ: {
        flexDirection: "row",
        alignItems: "center",
        gap: 20,
    },

    emoji: {
        backgroundColor: "#eeedfe",
        height: 40,
        width: 40,
        justifyContent: "center",
        alignItems: "center",
        borderRadius: 9,
    },

    emoji_char: {
        fontSize: 20,
    },

    title_champ: {
        fontSize: 18,
        fontWeight: 600,
    },

    modifier_bouton: {
        fontSize: 16,
        color: "#8e87e1",
        fontWeight: 600,
    },

    partenaire_top_side: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },

    pdp_partenaire: {
        backgroundColor: "#eeedfe",
        height: 40,
        width: 40,
        justifyContent: "center",
        alignItems: "center",
        borderRadius: 90,
    },

    pdp_partenaire_char: {
        color: "#4f4795",
        fontSize: 20,
        marginTop: -4,
    },

    lie: {
        backgroundColor: "#e1f5ee",
        padding: 4,
        paddingLeft: 10,
        paddingRight: 10,
        borderRadius: 13
    },

    bouton: {
        alignItems: "center",
        justifyContent: "center",
        padding: 8,
        borderColor: "#d2d2d2",
        borderWidth: 1,
        borderRadius: 8,
    },
})