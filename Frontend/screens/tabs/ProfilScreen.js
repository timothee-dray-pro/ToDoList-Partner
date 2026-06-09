import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View, Text, ScrollView, Modal, TextInput } from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { useTasks } from '../../context/TaskContext';

export default function Profil ({ navigation }) {
    const [modalPartenaire, setModalPartenaire] = useState(false);
    const [modalPrenom, setModalPrenom] = useState(false);
    const [modalMail, setModalMail] = useState(false);
    const [modalPassword, setModalPassword] = useState(false);

    const [mailNewPartenaire, setMailNewPartenaire] = useState("");
    const [newPrenom, setNewPrenom] = useState("");
    const [newMail, setNewMail] = useState("");
    
    const [oldPassword, setOldPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [passwordError, setPasswordError] = useState("");

    const {taches, token, UpdateToken, prenom, mail, prenomPartenaire, mailPartenaire, havePartenaire, ChangePartner, UpdateName, UpdateMail, UpdatePassword} = useTasks();

    useEffect(() => {
        if (!token) navigation.replace("Authentification");
    }, [token]);

    const Partenaire = async () => {
        if (!mailNewPartenaire.trim()) return;
        await ChangePartner(mailNewPartenaire);
        setModalPartenaire(false);
        setMailNewPartenaire("");
    };

    const HandleUpdatePrenom = async () => {
        if (!newPrenom.trim()) return;
        await UpdateName(newPrenom);
        setModalPrenom(false);
        setNewPrenom("");
    };

    const HandleUpdateMail = async () => {
        if (!newMail.trim()) return;
        await UpdateMail(newMail);
        setModalMail(false);
        setNewMail("");
    };

    const HandleUpdatePassword = async () => {
        setPasswordError("");
        if (!oldPassword.trim()) {
            setPasswordError("Veuillez entrer votre ancien mot de passe.");
            return;
        }
        if (newPassword !== confirmPassword) {
            setPasswordError("Les nouveaux mots de passe ne correspondent pas.");
            return;
        }
        await UpdatePassword(oldPassword, newPassword);
        setModalPassword(false);
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
    };

    return (
        <View style={{flex: 1}}>
            <View style={styles.header}>
                <View style={styles.header_contenair}>
                    <View style={styles.pdp}>
                        <Text style={{color: "white", fontSize: 30}}>{prenom?.[0]?.toUpperCase() ?? ""}</Text>
                    </View>
                    <View>
                        <Text style={{color: "white", fontSize: 20, fontWeight: 500}}>{prenom?.[0]?.toUpperCase() + prenom?.slice(1)}</Text>
                        <Text style={{color: "#e1dfdf"}}>{mail}</Text>
                    </View>
                </View>
            </View>

            <ScrollView style={styles.body} contentContainerStyle={{paddingBottom: 50}}>
                <View style={styles.categorie}>
                    <Text style={styles.subtitle}>MES INFORMATIONS</Text>
                    <View style={styles.contenair}>

                        {/* PRÉNOM */}
                        <View style={[styles.champ, {borderBottomWidth: 1, borderColor: "#e5e4e3"}]}>
                            <View style={styles.left_side_champ}>
                                <View style={styles.emoji}>
                                    <Text style={styles.emoji_char}>✒️</Text>
                                </View>
                                <View>
                                    <Text style={styles.title_champ}>Prénom</Text>
                                    <Text style={styles.content_champ}>{prenom}</Text>
                                </View>
                            </View>
                            <Pressable onPress={() => { setNewPrenom(prenom); setModalPrenom(true); }}>
                                <Text style={styles.modifier_bouton}>Modifier</Text>
                            </Pressable>
                        </View>

                        {/* EMAIL */}
                        <View style={styles.champ}>
                            <View style={styles.left_side_champ}>
                                <View style={styles.emoji}>
                                    <Text style={styles.emoji_char}>＠</Text>
                                </View>
                                <View>
                                    <Text style={styles.title_champ}>Email</Text>
                                    <Text style={styles.content_champ}>{mail}</Text>
                                </View>
                            </View>
                            <Pressable onPress={() => { setNewMail(mail); setModalMail(true); }}>
                                <Text style={styles.modifier_bouton}>Modifier</Text>
                            </Pressable>
                        </View>

                        {/* MOT DE PASSE */}
                        <View style={[styles.champ, {borderTopWidth: 1, borderColor: "#e5e4e3"}]}>
                            <View style={styles.left_side_champ}>
                                <View style={styles.emoji}>
                                    <Text style={styles.emoji_char}>🔒</Text>
                                </View>
                                <View>
                                    <Text style={styles.title_champ}>Mot de passe</Text>
                                    <Text style={styles.content_champ}>••••••••</Text>
                                </View>
                            </View>
                            <Pressable onPress={() => { setModalPassword(true); }}>
                                <Text style={styles.modifier_bouton}>Modifier</Text>
                            </Pressable>
                        </View>
                    </View>
                </View>

                {/* MODAL PRÉNOM */}
                <Modal visible={modalPrenom} transparent animationType="fade" onRequestClose={() => setModalPrenom(false)}>
                    <View style={styles.overlay}>
                        <View style={styles.popup}>
                            <Text style={styles.popupTitle}>Modifier le prénom</Text>
                            <TextInput
                                value={newPrenom}
                                onChangeText={setNewPrenom}
                                placeholder="Nouveau prénom"
                                autoCapitalize="words"
                                style={styles.popupInput}
                            />
                            <Pressable onPress={HandleUpdatePrenom} style={({ pressed }) => [styles.bouton, { backgroundColor: pressed ? "#bbb8b8" : "#ffffff" }]}>
                                <Text style={{ fontSize: 17, fontWeight: '600' }}>Enregistrer</Text>
                            </Pressable>
                            <Pressable onPress={() => setModalPrenom(false)}>
                                <Text style={styles.annuler}>Annuler</Text>
                            </Pressable>
                        </View>
                    </View>
                </Modal>

                {/* MODAL EMAIL */}
                <Modal visible={modalMail} transparent animationType="fade" onRequestClose={() => setModalMail(false)}>
                    <View style={styles.overlay}>
                        <View style={styles.popup}>
                            <Text style={styles.popupTitle}>Modifier l'email</Text>
                            <TextInput
                                value={newMail}
                                onChangeText={setNewMail}
                                placeholder="Nouvel email"
                                keyboardType="email-address"
                                autoCorrect={false}
                                autoCapitalize="none"
                                style={styles.popupInput}
                            />
                            <Pressable onPress={HandleUpdateMail} style={({ pressed }) => [styles.bouton, { backgroundColor: pressed ? "#bbb8b8" : "#ffffff" }]}>
                                <Text style={{ fontSize: 17, fontWeight: '600' }}>Enregistrer</Text>
                            </Pressable>
                            <Pressable onPress={() => setModalMail(false)}>
                                <Text style={styles.annuler}>Annuler</Text>
                            </Pressable>
                        </View>
                    </View>
                </Modal>

                {/* MODAL MOT DE PASSE */}
                <Modal visible={modalPassword} transparent animationType="fade" onRequestClose={() => setModalPassword(false)}>
                    <View style={styles.overlay}>
                        <View style={styles.popup}>
                            <Text style={styles.popupTitle}>Modifier le mot de passe</Text>
                            <TextInput
                                value={oldPassword}
                                onChangeText={setOldPassword}
                                placeholder="Ancien mot de passe"
                                secureTextEntry
                                autoCapitalize="none"
                                autoCorrect={false}
                                style={styles.popupInput}
                            />
                            <TextInput
                                value={newPassword}
                                onChangeText={(v) => { setNewPassword(v); setPasswordError(""); }}
                                placeholder="Nouveau mot de passe"
                                secureTextEntry
                                autoCapitalize="none"
                                autoCorrect={false}
                                style={styles.popupInput}
                            />
                            <TextInput
                                value={confirmPassword}
                                onChangeText={(v) => { setConfirmPassword(v); setPasswordError(""); }}
                                placeholder="Confirmer le nouveau mot de passe"
                                secureTextEntry
                                autoCapitalize="none"
                                autoCorrect={false}
                                style={styles.popupInput}
                            />
                            {passwordError ? (
                                <Text style={styles.errorText}>{passwordError}</Text>
                            ) : null}
                            <Pressable onPress={HandleUpdatePassword} style={({ pressed }) => [styles.bouton, { backgroundColor: pressed ? "#bbb8b8" : "#ffffff" }]}>
                                <Text style={{ fontSize: 17, fontWeight: '600' }}>Enregistrer</Text>
                            </Pressable>
                            <Pressable onPress={() => { setModalPassword(false); setPasswordError(""); setOldPassword(""); setNewPassword(""); setConfirmPassword(""); }}>
                                <Text style={styles.annuler}>Annuler</Text>
                            </Pressable>
                        </View>
                    </View>
                </Modal>

                {/* PARTENAIRE */}
                <View style={styles.categorie}>
                    <Text style={styles.subtitle}>MON PARTENAIRE</Text>
                    <View style={[styles.contenair, {padding: 25, gap: 20}]}>
                        <View style={styles.partenaire_top_side}>
                            { havePartenaire ?
                                <View style={{flexDirection: "row", alignItems: "center", gap: 20}}>
                                    <View style={styles.pdp_partenaire}>
                                        <Text style={styles.pdp_partenaire_char}>{prenomPartenaire?.[0]?.toUpperCase()}</Text>
                                    </View>
                                    <View>
                                        <Text style={styles.title_champ}>{prenomPartenaire}</Text>
                                        <Text>{mailPartenaire}</Text>
                                    </View>
                                </View>
                            : <Text style={{fontSize: 18, fontWeight: 600}}>Pas de partenaire</Text>}
                            { havePartenaire ?
                                <View style={styles.lie}><Text style={{color:"#105546"}}>Lié ✔</Text></View>
                            :
                                <View style={styles.nonlie}><Text style={{color:"#551010"}}>Lié ✘</Text></View>
                            }
                        </View>

                        <Modal visible={modalPartenaire} transparent animationType="fade" onRequestClose={() => setModalPartenaire(false)}>
                            <View style={styles.overlay}>
                                <View style={styles.popup}>
                                    <Text style={styles.popupTitle}>Ajouter l'email de votre partenaire</Text>
                                    <TextInput
                                        value={mailNewPartenaire}
                                        onChangeText={setMailNewPartenaire}
                                        placeholder="Entrez le mail"
                                        keyboardType="email-address"
                                        autoCorrect={false}
                                        autoCapitalize="none"
                                        style={styles.popupInput}
                                    />
                                    <Pressable onPress={Partenaire} style={({ pressed }) => [styles.bouton, { backgroundColor: pressed ? "#bbb8b8" : "#ffffff" }]}>
                                        <Text style={{ fontSize: 17, fontWeight: '600' }}>+ Ajouter</Text>
                                    </Pressable>
                                    <Pressable onPress={() => setModalPartenaire(false)}>
                                        <Text style={styles.annuler}>Annuler</Text>
                                    </Pressable>
                                </View>
                            </View>
                        </Modal>

                        <Pressable onPress={() => setModalPartenaire(true)} style={({ pressed }) => [styles.bouton, { backgroundColor: pressed ? "#bbb8b8" : "#ffffff" }]}>
                            <Text style={{fontSize: 17, fontWeight:600}}>{havePartenaire ? "Changer de partenaire" : "Ajouter un partenaire"}</Text>
                        </Pressable>
                    </View>
                </View>

                <Pressable
                    style={({ pressed }) => [styles.bouton, { backgroundColor: pressed ? "#bbb8b8" : "#ffffff", justifyContent: "center", alignItems: "center", marginBottom: 20 }]}
                    onPress={() => navigation.push("CustomRecompense")}
                >
                    <Text style={{fontSize: 17, fontWeight:600, textAlign: "center"}}>
                        <FontAwesome name={"star"}/>  Personnaliser mes{"\n"}récompenses
                    </Text>
                </Pressable>

                <View style={styles.categorie}>
                    <Text style={styles.subtitle}>COMPTE</Text>
                    <Pressable onPress={() => UpdateToken("")} style={({ pressed }) => [styles.bouton, { backgroundColor: pressed ? "#bbb8b8" : "#ffffff" }]}>
                        <Text style={{fontSize: 17, fontWeight:600}}>Se déconnecter</Text>
                    </Pressable>
                </View>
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
        fontSize: 15,
        fontWeight: 600,
    },
    content_champ: {
        fontSize: 12,
    },
    modifier_bouton: {
        fontSize: 14,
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
        marginTop: -2,
        marginLeft: 1,
    },
    lie: {
        backgroundColor: "#e1f5ee",
        padding: 4,
        paddingLeft: 10,
        paddingRight: 10,
        borderRadius: 13
    },
    nonlie: {
        backgroundColor: "#f5e1e1",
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
    overlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.5)",
        justifyContent: "center",
        alignItems: "center",
    },
    popup: {
        width: 280,
        padding: 20,
        backgroundColor: "white",
        borderRadius: 12,
        gap: 12,
    },
    popupTitle: {
        fontSize: 16,
        fontWeight: '500',
        color: '#333',
    },
    popupInput: {
        backgroundColor: "#f2f2f2",
        borderWidth: 1,
        borderColor: "#cfcfcd",
        borderRadius: 12,
        padding: 10,
        fontSize: 14,
    },
    annuler: {
        textAlign: 'center',
        color: '#999',
        fontSize: 13,
        marginTop: 4,
    },
    errorText: {
        color: '#E24B4A',
        fontSize: 12,
        textAlign: 'center',
    },
});