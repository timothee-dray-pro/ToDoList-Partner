import { useMemo, useState } from "react";
import {
  Pressable,
  StyleSheet,
  View,
  Text,
  TextInput,
  Modal,
} from "react-native";

export default function Selector({
  onChange,
  valueDeparture,
  values,
  add = false,
}) {
  const [modal, setModal] = useState(false);
  const [newOptionLabel, setNewOptionLabel] = useState("");
  // Options ajoutées manuellement par l'utilisateur en plus de la liste de base
  const [optionsAjoutees, setOptionsAjoutees] = useState([]);

  // On calcule la liste affichée directement à partir des props + des ajouts,
  // au lieu de la copier dans un state synchronisé par useEffect (source de bugs
  // si "values" ou "valueDeparture" changent après le premier rendu)
  const optionsAffichees = useMemo(() => {
    const toutesLesOptions = [...values, ...optionsAjoutees];
    if (!toutesLesOptions.includes(valueDeparture)) {
      toutesLesOptions.push(valueDeparture);
    }
    return toutesLesOptions;
  }, [values, optionsAjoutees, valueDeparture]);

  const ajouterOption = () => {
    const optionSaisie = newOptionLabel.trim();

    if (!optionSaisie) return;
    if (optionsAffichees.includes(optionSaisie)) {
      setModal(false);
      setNewOptionLabel("");
      return;
    }

    setOptionsAjoutees((prev) => [...prev, optionSaisie]);
    onChange(optionSaisie);
    setModal(false);
    setNewOptionLabel("");
  };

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
              value={newOptionLabel}
              onChangeText={setNewOptionLabel}
              placeholder="Entrez le nouveau choix"
              style={styles.popupInput}
            />
            <Pressable
              onPress={ajouterOption}
              style={({ pressed }) => [
                styles.bouton,
                { backgroundColor: pressed ? "#bbb8b8" : "#ffffff" },
              ]}
            >
              <Text style={{ fontSize: 17, fontWeight: "600" }}>+ Ajouter</Text>
            </Pressable>
            <Pressable onPress={() => setModal(false)}>
              <Text style={styles.annuler}>Annuler</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {optionsAffichees.map((option, key) => (
        <Pressable
          key={key}
          onPress={() => onChange(option)}
          style={
            valueDeparture === option
              ? styles.bouton_point_true
              : styles.bouton_point_false
          }
        >
          <Text style={styles.bouton_text}>{option}</Text>
        </Pressable>
      ))}

      {add && (
        <Pressable onPress={() => setModal(true)} style={styles.boutonPlus}>
          <Text style={styles.bouton_text}>+</Text>
        </Pressable>
      )}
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
    borderColor: "#b7b1ee",
    borderRadius: 8,
    padding: 9.3,
  },
  bouton_point_false: {
    backgroundColor: "#f2f2f2",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#d5d4ce",
    borderRadius: 8,
    padding: 9.3,
  },
  boutonPlus: {
    backgroundColor: "#f2f2f2",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#d5d4ce",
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
    fontWeight: "500",
    color: "#333",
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
    textAlign: "center",
    color: "#999",
    fontSize: 13,
    marginTop: 4,
  },
});
