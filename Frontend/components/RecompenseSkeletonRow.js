import { View, StyleSheet } from "react-native";
import { Card, Skeleton, RADIUS, SPACING } from "./ui";

// Reproduit la forme d'une vraie carte Recompense (emoji + titre + bouton),
// mais avec des blocs floutés à la place des vraies données. Utilisé pendant
// le chargement initial pour éviter le flash "aucune récompense" avant que
// les vraies arrivent.
export default function RecompenseSkeletonRow() {
  return (
    <Card style={styles.card} padded={false}>
      <View style={styles.left}>
        <Skeleton show width={50} height={50} radius="round" />
        <Skeleton show width={120} height={18} />
      </View>
      <Skeleton show width={60} height={34} radius={RADIUS.sm} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginVertical: SPACING.xs,
    padding: SPACING.md,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
  },
});
