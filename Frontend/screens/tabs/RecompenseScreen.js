import { StyleSheet, View, ScrollView } from "react-native";
import FontAwesome from "react-native-vector-icons/FontAwesome";
import Recompense from "../../components/Recompense";
import { useTasks } from "../../context/TaskContext";
import { useEffect } from "react";
import {
  COLORS,
  RADIUS,
  SPACING,
  AppText,
  ScreenHeader,
} from "../../components/ui";

// Rajoute des espaces dans mes nombres, 2000000 -> "2 000 000"
function formatNumber(n) {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

export default function RecompenseScreen({ navigation }) {
  const { points, token, rewardPartenaire, havePartenaire } = useTasks();

  useEffect(() => {
    if (!token) navigation.replace("Authentification");
  }, [token]);

  return (
    <View style={{ flex: 1 }}>
      <ScreenHeader title="Récompenses" subtitle="Échange tes points gagnés" />

      {/* Bandeau du solde de points */}
      <View style={styles.banner}>
        <View style={styles.icon}>
          <FontAwesome name={"star"} size={30} color={COLORS.white} />
        </View>

        <View>
          <AppText variant="title" onDark style={styles.pointsValue}>
            {points ? formatNumber(points) : 0}
          </AppText>
          <AppText variant="body" style={styles.pointsLabel}>
            points gagnés
          </AppText>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
      >
        {havePartenaire ? (
          rewardPartenaire.map((r) => (
            <Recompense
              key={r.id}
              emoji={r.emoji}
              title={r.name}
              point={r.points}
            />
          ))
        ) : (
          <AppText variant="body" style={styles.emptyText}>
            Pas de partenaire
          </AppText>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
    marginHorizontal: 25,
    marginTop: -SPACING.md,
    padding: 15,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.primaryDark,
  },
  icon: {
    backgroundColor: COLORS.primary,
    width: 50,
    height: 50,
    borderRadius: RADIUS.round,
    alignItems: "center",
    justifyContent: "center",
  },
  pointsValue: {
    fontWeight: "800",
  },
  pointsLabel: {
    color: COLORS.textOnPrimaryMuted,
  },
  list: {
    marginTop: SPACING.xl,
    paddingHorizontal: 25,
    paddingBottom: 50,
  },
  emptyText: {
    textAlign: "center",
    marginTop: SPACING.lg,
    color: COLORS.textMuted,
  },
});
