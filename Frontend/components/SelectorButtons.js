import { StyleSheet, View, Text, Pressable } from "react-native";

// Les paliers de points proposés — un seul endroit à modifier si on veut en ajouter
const PALIERS_DE_POINTS = [5, 10, 20, 30, 50];

export default function SelectorButtons({ onChange, value }) {
  return (
    <View style={styles.body}>
      {PALIERS_DE_POINTS.map((palier) => {
        const isSelected = value === palier;

        return (
          <Pressable
            key={palier}
            onPress={() => onChange(palier)}
            style={
              isSelected
                ? styles.bouton_point_selected
                : styles.bouton_point_unselected
            }
          >
            <Text
              style={
                isSelected
                  ? styles.bouton_text_selected
                  : styles.bouton_text_unselected
              }
            >
              +{palier}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  body: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  bouton_text_selected: {
    fontSize: 17,
    color: "white",
  },

  bouton_text_unselected: {
    fontSize: 17,
    color: "black",
  },

  bouton_point_selected: {
    backgroundColor: "#7F77DD",
    width: "18%",
    padding: 7,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#6e64ce",
    borderRadius: 8,
  },

  bouton_point_unselected: {
    backgroundColor: "white",
    width: "18%",
    padding: 7,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e7e6e5",
    borderRadius: 8,
  },
});
