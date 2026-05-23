import { Pressable, StyleSheet, View, Text, TextInput } from 'react-native';
import { useState } from 'react';
import SelectorButtons from '../../components/SelectorButtons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTasks } from '../../context/TaskContext';

export default function AddTask({ navigation }) {
  const [name, setName] = useState("");
  const [point, setPoint]= useState(0);
  const [erreur, setErreur] = useState("");
  const {taches, points, AddTask, UpdateTask} = useTasks();

  const addTask = async () => {
    if (name === "")
    {
      setErreur("Nom de la tâche imcomplet");
    }

    else if (name.length > 20)
    {
      setErreur("Nom de la tâche trop long");
    }

    else
    {
      //await AsyncStorage.removeItem('taches');
      await AddTask(name, point);
      navigation.navigate('Tabs');
    }
  }

  return (
    <View>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.navigate('Tabs')} style={({ pressed }) => [
          styles.bouton_retour,
          {
              backgroundColor: pressed ? '#b0a9f4' : '#9992e5',
          }
        ]}
        >
          <Text style={{color:"white", fontSize:25}}>{"<" /* accolade parce que sinon vs surligne en rouge et c'est moche */ }</Text>
        </Pressable>
        <Text style={styles.title}>
            Nouvelle tâche
        </Text>
        <View style={{height:40, width: 40}}></View>
      </View>

      <View style={styles.body}>
        <View>
          <Text style={styles.subtitle}>Nom de la tâche</Text>
          <TextInput
            style={styles.input}
            placeholder='Ex: Faire la lessive...'
            onChangeText={(e) => setName(e)}
            value={name}
          />
        </View>
        
        <View>
          <Text style={styles.subtitle}>Points attribués</Text>
          <SelectorButtons onChange={setPoint} value={point}/>
        </View>
        <Pressable onPress={addTask} style={({ pressed }) => [
          styles.bouton_add_task,
          {
            backgroundColor: pressed ? "#bbb8b8" : "#ffffff",
          }
        ]}>
          <Text style={styles.bouton_text}>Ajouter la tâche</Text>
        </Pressable>
        <View style={{justifyContent: "center", alignItems: "center", width: "100%"}}>
          <Text style={{color: "red", fontSize:20, fontWeight: 800}}>{erreur}</Text>
        </View>
      </View>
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
    width: 40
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
    fontSize: 17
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
  }
});