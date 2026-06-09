import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View, Text, TextInput, Modal } from 'react-native';

export default function Selector({ onChange, valueDeparture, values, add = false }) {
    const [modal, setModal] = useState(false);
    const [newChar, setNewChar] = useState("");
    const [Values, setValues] = useState(values);

    useEffect(() => {
        if (!Values.includes(valueDeparture)) setValues([...Values, valueDeparture]);
    }, [valueDeparture])

    return (
        <View style={styles.body}>

            {/* Modal native — s'affiche toujours en premier plan */}
            <Modal
                visible={modal}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setModal(false)}
            >
                <View style={styles.overlay}>
                    <View style={styles.popup}>
                        <Text style={styles.popupTitle}>Ajouter un choix</Text>
                        <TextInput
                            value={newChar}
                            onChangeText={(e) => setNewChar(e)}
                            placeholder="Entrez le nouveau choix"
                            style={styles.popupInput}
                        />
                        <Pressable
                            onPress={() => {
                                setModal(false);
                                setValues([...Values, newChar]);
                                setNewChar("");
                            }}
                            style={({ pressed }) => [
                                styles.bouton,
                                { backgroundColor: pressed ? "#bbb8b8" : "#ffffff" }
                            ]}
                        >
                            <Text style={{ fontSize: 17, fontWeight: '600' }}>+ Ajouter</Text>
                        </Pressable>
                        <Pressable onPress={() => setModal(false)}>
                            <Text style={styles.annuler}>Annuler</Text>
                        </Pressable>
                    </View>
                </View>
            </Modal>

            {Values.map((value, key) =>
                <Pressable
                    key={key}
                    onPress={() => onChange(value)}
                    style={valueDeparture === value ? styles.bouton_point_true : styles.bouton_point_false}
                >
                    <Text style={styles.bouton_text}>{value}</Text>
                </Pressable>
            )}

            {add &&
                <Pressable onPress={() => setModal(true)} style={styles.boutonPlus}>
                    <Text style={styles.bouton_text}>+</Text>
                </Pressable>
            }
        </View>
    );
}

const styles = StyleSheet.create({
    body: {
        flexDirection: "row",
        gap: 5.2,
        flexWrap: "wrap",
        flex: 1,
    },
    bouton_text: {
        fontSize: 17,
        color: "black",
    },
    bouton_point_true: {
        backgroundColor: "#eeedfe",
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1,
        borderColor: '#b7b1ee',
        borderRadius: 8,
        padding: 9.3,
    },
    bouton_point_false: {
        backgroundColor: "#f2f2f2",
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1,
        borderColor: '#d5d4ce',
        borderRadius: 8,
        padding: 9.3,
    },
    boutonPlus: {
        backgroundColor: "#f2f2f2",
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1,
        borderColor: '#d5d4ce',
        borderStyle: "dashed",
        borderRadius: 8,
        padding: 9.3,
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
    bouton: {
        alignItems: "center",
        justifyContent: "center",
        padding: 10,
        borderColor: "#d2d2d2",
        borderWidth: 1,
        borderRadius: 8,
    },
    annuler: {
        textAlign: 'center',
        color: '#999',
        fontSize: 13,
        marginTop: 4,
    },
});