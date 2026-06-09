import { Pressable, StyleSheet, View, Text, TextInput, Animated } from 'react-native';
import { useEffect, useState, useRef } from 'react';
import SelectorButtons from '../../components/SelectorButtons';
import { useTasks } from '../../context/TaskContext';

export default function AddTask({ navigation }) {
  const [name, setName] = useState("");
  const [point, setPoint] = useState(5);
  const [erreur, setErreur] = useState("");
  const { AddTask, token } = useTasks();
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!token) navigation.replace("Authentification");
  }, [token]);

  const showError = (msg) => {
    setErreur(msg);
    Animated.sequence([
      Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.delay(3000),
      Animated.timing(fadeAnim, { toValue: 0, duration: 400, useNativeDriver: true }),
    ]).start(() => setErreur(""));
  };

  const addTask = async () => {
    if (name === "") {
      showError("Le nom de la tâche est obligatoire.");
      return;
    }
    if (name.length > 20) {
      showError("Le nom de la tâche ne peut pas dépasser 20 caractères.");
      return;
    }

    const res = await AddTask(name, point);

    if (!res.result) {
      showError(res.msg);
      return;
    }

    navigation.navigate('Tabs');
  };

  return (
    <View style={{flex: 1}}>
      <View style={styles.header}>
        <Pressable
          onPress={() => navigation.navigate('Tabs')}
          style={({ pressed }) => [
            styles.bouton_retour,
            { backgroundColor: pressed ? '#b0a9f4' : '#9992e5' }
          ]}
        >
          <Text style={{color:"white", fontSize:25}}>{"<"}</Text>
        </Pressable>
        <Text style={styles.title}>Nouvelle tâche</Text>
        <View style={{height:40, width: 40}} />
      </View>

      <View style={styles.body}>
        <View>
          <Text style={styles.subtitle}>Nom de la tâche</Text>
          <TextInput
            style={styles.input}
            placeholder='Ex: Faire la lessive...'
            onChangeText={(e) => { setName(e); setErreur(""); }}
            value={name}
            maxLength={20}
          />
        </View>

        <View>
          <Text style={styles.subtitle}>Points attribués</Text>
          <SelectorButtons onChange={setPoint} value={point}/>
        </View>

        <Pressable
          onPress={addTask}
          style={({ pressed }) => [
            styles.bouton_add_task,
            { backgroundColor: pressed ? "#bbb8b8" : "#ffffff" }
          ]}
        >
          <Text style={styles.bouton_text}>Ajouter la tâche</Text>
        </Pressable>
      </View>

      {/* Toast erreur */}
      {erreur ? (
        <Animated.View style={[styles.toast, { opacity: fadeAnim }]}>
          <Text style={styles.toastText}>⚠️ {erreur}</Text>
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 150,
    backgroundColor: '#7F77DD',
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-evenly",
  },
  title: {
    paddingTop: 30,
    fontSize: 30,
    fontWeight: '500',
    color: 'white',
  },
  bouton_retour: {
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 25,
    height: 40,
    width: 40,
  },
  body: {
    margin: 30,
    height: "60%",
    justifyContent: "space-around",
  },
  subtitle: {
    fontSize: 20,
    marginBottom: 5,
  },
  input: {
    backgroundColor: "white",
    borderColor: '#e7e6e5',
    borderWidth: 1,
    borderRadius: 8,
    paddingLeft: 10,
    fontSize: 17,
  },
  bouton_text: {
    fontSize: 17,
  },
  bouton_add_task: {
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: '#e7e6e5',
    borderRadius: 8,
    padding: 10,
    backgroundColor: "white",
  },
  toast: {
    position: "absolute",
    bottom: 30,
    left: 20,
    right: 20,
    backgroundColor: "#FCEBEB",
    borderWidth: 1,
    borderColor: "#F09595",
    borderRadius: 12,
    padding: 12,
    zIndex: 99,
    alignItems: "center",
  },
  toastText: {
    color: "#A32D2D",
    fontSize: 14,
    fontWeight: '500',
    textAlign: "center",
  },
});