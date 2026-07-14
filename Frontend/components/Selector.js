import { useMemo, useState } from "react";
import { Pressable, StyleSheet, View, Text } from "react-native";
import { COLORS, RADIUS, FormModal, TextField } from "./ui";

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

  const fermerModal = () => {
    setModal(false);
    setNewOptionLabel("");
  };

  const ajouterOption = () => {
    const optionSaisie = newOptionLabel.trim();

    if (!optionSaisie) return;
    if (optionsAffichees.includes(optionSaisie)) {
      fermerModal();
      return;
    }

    setOptionsAjoutees((prev) => [...prev, optionSaisie]);
    onChange(optionSaisie);
    fermerModal();
  };

  return (
    <View style={styles.body}>
      <FormModal
        visible={modal}
        title="Ajouter un choix"
        onClose={fermerModal}
        onSubmit={ajouterOption}
        submitLabel="+ Ajouter"
      >
        <TextField
          value={newOptionLabel}
          onChangeText={setNewOptionLabel}
          placeholder="Entrez le nouveau choix"
        />
      </FormModal>

      {optionsAffichees.map((option, key) => {
        const isSelected = valueDeparture === option;

        return (
          <Pressable
            key={key}
            onPress={() => onChange(option)}
            style={[styles.pill, isSelected && styles.pillSelected]}
          >
            <Text style={styles.pillText}>{option}</Text>
          </Pressable>
        );
      })}

      {add && (
        <Pressable
          onPress={() => setModal(true)}
          style={[styles.pill, styles.pillAdd]}
        >
          <Text style={styles.pillText}>+</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  body: {
    flexDirection: "row",
    gap: 6,
    flexWrap: "wrap",
    flex: 1,
  },
  pill: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    padding: 9,
  },
  pillSelected: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  pillAdd: {
    borderStyle: "dashed",
  },
  pillText: {
    fontSize: 17,
    color: COLORS.text,
  },
});
