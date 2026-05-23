import { Pressable, StyleSheet, View, Text, ScrollView } from 'react-native';
import Task from '../../components/Task';
import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DisplayAllTaches } from '../../utils/AsyncStorage';
import { useTasks } from '../../context/TaskContext';


export default function HomeScreen({ navigation }) {
  const {taches, points, AddTask, UpdateTask, token} = useTasks();

  useEffect(() => {
    console.log(process.env.EXPO_PUBLIC_URL_BACKEND);
    if (!token) navigation.replace("Authentification");
  }, [])

  return (
    <View>
      <View style={styles.header}>
        <Text style={styles.title}>
            Bonjour Carmen 👋
        </Text>
      </View>
      <Pressable onPress={() => navigation.navigate('AddTask')} style={({ pressed }) => [
        styles.nouvelle_tache,
        {
            backgroundColor: pressed ? '#463ea3' : '#534ab7',
        }
      ]}>
        <View style={{flexDirection:"row", alignItems:"center", gap: 10}}>
          <View style={styles.bouton_plus}>
            <Text style={{color: "white", fontSize: 20}}>+</Text>
          </View>

          <View>
            <Text style={{color: "white", fontSize: 18}}>Ajouter une tâche</Text>
            <Text style={{color:"#a8a4d0", fontSize:14}}>Gagne des points en faisant tes{"\n"}tâches</Text>
          </View>
        </View>

        <Text style={{color:"#a8a4d0", fontSize:15}}>{">" /* accolade parce que sinon vs surligne en rouge et c'est moche */ }</Text>
      </Pressable>

      <Pressable style={{backgroundColor: "red", width: 50}} onPress={() => navigation.push('Authentification')}><Text>DEBUG</Text></Pressable>

      <ScrollView style={{marginTop: 30}}>
        {taches.map((tache, index) => <Task key={index} id={tache.id} text={tache.titre} point={tache.point} valid={tache.valid}/>)}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 150,
    backgroundColor: '#7F77DD',
    alignItems: 'center',
    justifyContent: 'center',
  },

  title: {
    paddingTop: 30,
    fontSize: 30,
    fontWeight: '500',
    color: 'white',
  },

  nouvelle_tache: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",

    marginLeft: 25,
    marginRight: 25,
    marginTop: -11,
    padding: 15,

    borderRadius: 20,
  },

  bouton_plus: {
    backgroundColor: "#6d65c2",
    width: 30,
    height: 30,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center"
  }
});