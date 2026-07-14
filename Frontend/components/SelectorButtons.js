import { StyleSheet, View, Text, Pressable } from "react-native";
import { COLORS, RADIUS } from "./ui";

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
            style={[styles.pill, isSelected && styles.pillSelected]}
          >
            <Text style={[styles.text, isSelected && styles.textSelected]}>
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
  pill: {
    width: "18%",
    padding: 7,
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
  },
  pillSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  text: {
    fontSize: 17,
    color: COLORS.text,
  },
  textSelected: {
    color: COLORS.white,
  },
});
