import AsyncStorage from '@react-native-async-storage/async-storage';

// Tache

// Display async storage
export const DisplayAllTaches = async () => {
    await AsyncStorage.setItem('points', JSON.stringify(0))
    console.log("oui")
    const data = JSON.parse(await AsyncStorage.getItem("points"));
    console.log(data);
}

// Get Tache
export const GetTaches = async () => {
    const data = JSON.parse(await AsyncStorage.getItem("taches"));
    return data;
}

// On coche l'élément, valid doit donc être mis à jour
export const UpdateTache = async (id) => {
    const data = JSON.parse(await AsyncStorage.getItem("taches"));
    const result = [];
    for (let value of data)
    {
        if (value.id === id)
        {
            result.push({titre: value.titre, point: value.point, valid: !value.valid, id: id});
        }
        else
        {
            result.push(value);
        }
    }
    await AsyncStorage.setItem('taches', JSON.stringify(result));
}


// Delete one element by id
export const DeleteTask = async (id) => {
    const data = JSON.parse(await AsyncStorage.getItem("taches"));
    const result = [];
    for (let value of data)
    {
        if (value.id !== id)
        {
            result.push(value);
        }
    }
    await AsyncStorage.setItem('taches', JSON.stringify(result));
}

// Add one tache
export const AddTache = async (titre, point) => {
    const data = JSON.parse(await AsyncStorage.getItem("taches"));
    if (data === null)
    {
        await AsyncStorage.setItem('taches', JSON.stringify([{titre: titre, point: point, valid: false, id: Date.now().toString()}]))
    }
    else
    {
        await AsyncStorage.setItem('taches', JSON.stringify([...data, {titre: titre, point: point, valid: false, id: Date.now().toString()}]));
    }
}
 
// Add point
export const AddPoints = async (point) => {
    
    const data = JSON.parse(await AsyncStorage.getItem("points"));
    if (data === null)
    {
        await AsyncStorage.setItem('points', JSON.stringify(point));
    }
    else
    {
        await AsyncStorage.setItem('points', JSON.stringify(data + point));
    }
}

// Get Tache
export const GetPoints = async () => {
    const data = JSON.parse(await AsyncStorage.getItem("points"));
    return data;
}