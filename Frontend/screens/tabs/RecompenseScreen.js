import { StyleSheet, View, ScrollView, RefreshControl } from "react-native";
import FontAwesome from "react-native-vector-icons/FontAwesome";
import Recompense from "../../components/Recompense";
import RecompenseSkeletonRow from "../../components/RecompenseSkeletonRow";
import { useApp } from "../../context/AppContext";
import { useEffect, useState } from "react";
import {
  COLORS,
  RADIUS,
  SPACING,
  AppText,
  ScreenHeader,
  Skeleton,
} from "../../components/ui";

// Le bandeau de points est sur primaryDark (plus foncé que le header violet) :
// on éclaircit légèrement pour que le skeleton reste visible sans jurer.
const SKELETON_ON_BANNER = {
  colors: [COLORS.primary, COLORS.primaryLight, COLORS.primary],
  backgroundColor: COLORS.primary,
};

// Rajoute des espaces dans mes nombres, 2000000 -> "2 000 000"
function formatNumber(n) {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

export default function RecompenseScreen({ navigation }) {
  const {
    points,
    token,
    rewardPartenaire,
    havePartenaire,
    isReady,
    refreshData,
  } = useApp();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (!token) navigation.replace("Authentification");
  }, [token]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshData();
    setRefreshing(false);
  };

  return (
    <View style={{ flex: 1 }}>
      <ScreenHeader title="Récompenses" subtitle="Échange tes points gagnés" />

      {/* Bandeau du solde de points */}
      <View style={styles.banner}>
        <View style={styles.icon}>
          <FontAwesome name={"star"} size={30} color={COLORS.white} />
        </View>

        <View>
          <Skeleton
            show={!isReady}
            width={160}
            height={40}
            {...SKELETON_ON_BANNER}
          >
            <AppText variant="title" onDark style={styles.pointsValue}>
              {points ? formatNumber(points) : 0}
            </AppText>
          </Skeleton>
          <AppText variant="body" style={styles.pointsLabel}>
            points gagnés
          </AppText>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.primary}
          />
        }
      >
        {!isReady ? (
          [0, 1, 2].map((i) => <RecompenseSkeletonRow key={i} />)
        ) : havePartenaire ? (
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
