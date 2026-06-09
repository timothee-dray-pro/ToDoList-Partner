import { Pressable, StyleSheet, View, Text, TextInput } from 'react-native';


export default function SelectorButtons ({onChange, value}) {
    return(
        <View style={styles.body}>
            <Pressable onPress={() => onChange(5)} style={value === 5 ? styles.bouton_point_true : styles.bouton_point_false}>
                <Text style={value === 5 ? styles.bouton_text_true : styles.bouton_text_false}>
                    +5
                </Text>
            </Pressable>

            <Pressable onPress={() => onChange(10)} style={value === 10 ? styles.bouton_point_true : styles.bouton_point_false}>
                <Text style={value === 10 ? styles.bouton_text_true : styles.bouton_text_false}>
                    +10
                </Text>
            </Pressable>
            
            <Pressable onPress={() => onChange(20)} style={value === 20 ? styles.bouton_point_true : styles.bouton_point_false}>
                <Text style={value === 20 ? styles.bouton_text_true : styles.bouton_text_false}>
                    +20
                </Text>
            </Pressable>
            
            <Pressable onPress={() => onChange(30)} style={value === 30 ? styles.bouton_point_true : styles.bouton_point_false}>
                <Text style={value === 30 ? styles.bouton_text_true : styles.bouton_text_false}>
                    +30
                </Text>
            </Pressable>
            
            <Pressable onPress={() => onChange(50)} style={value === 50 ? styles.bouton_point_true : styles.bouton_point_false}>
                <Text style={value === 50 ? styles.bouton_text_true : styles.bouton_text_false}>
                    +50
                </Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    body: {
        flexDirection: "row",
        justifyContent: "space-between",
    },

    bouton_text_true: {
        fontSize: 17,
        color: "white",
    },

    bouton_text_false: {
        fontSize: 17,
        color: "black",
    },

    bouton_point_true: {
        backgroundColor: "#7F77DD",
        width: "18%",
        padding: 7,
        alignItems: "center",
        borderWidth: 1,
        borderColor: '#6e64ce',
        borderRadius: 8,
    },

    bouton_point_false: {
        backgroundColor: "white",
        width: "18%",
        padding: 7,
        alignItems: "center",
        borderWidth: 1,
        borderColor: '#e7e6e5',
        borderRadius: 8,
    },
})