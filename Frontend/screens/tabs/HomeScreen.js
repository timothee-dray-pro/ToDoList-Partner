import { Pressable, StyleSheet, View, RefreshControl } from "react-native";
import DayCalendar from "../../components/DayCalendar";
import { useEffect, useState } from "react";
import { useApp } from "../../context/AppContext";
import { useToast } from "../../context/ToastContext";
import {
  COLORS,
  RADIUS,
  SPACING,
  AppText,
  ScreenHeader,
} from "../../components/ui";

export default function HomeScreen({ navigation }) {
  const { taches, token, prenom, isReady, refreshData } = useApp();
  const { showToast } = useToast();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (!token) navigation.replace("Authentification");
  }, [token]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshData();
    setRefreshing(false);
  };

  const prenomCapitalise = prenom
    ? prenom[0].toUpperCase() + prenom.slice(1)
    : "";

  return (
    <View style={{ flex: 1 }}>
      <ScreenHeader
        title={`Bonjour ${prenomCapitalise} 👋`}
        loading={!isReady}
      />

      {/* Raccourci vers la création d'une tâche */}
      <Pressable
        onPress={() => navigation.navigate("AddTask")}
        style={({ pressed }) => [
          styles.nouvelleTache,
          {
            backgroundColor: pressed
              ? COLORS.primaryPressed
              : COLORS.primaryDark,
          },
        ]}
      >
        <View style={styles.nouvelleTacheLeft}>
          <View style={styles.plusButton}>
            <AppText style={styles.plusChar}>+</AppText>
          </View>
          <View>
            <AppText variant="heading" onDark>
              Ajouter une tâche
            </AppText>
            <AppText variant="caption" style={styles.subtitle}>
              Gagne des points en faisant tes{"\n"}tâches
            </AppText>
          </View>
        </View>
        <AppText variant="body" style={styles.chevron}>
          {">"}
        </AppText>
      </Pressable>

      {/* Calendrier : place les tâches du contexte par heure */}
      <View style={{ flex: 1 }}>
        <DayCalendar
          taches={taches}
          onError={showToast}
          loading={!isReady}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={COLORS.primary}
            />
          }
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  nouvelleTache: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginHorizontal: 25,
    marginTop: -SPACING.md,
    padding: 15,
    borderRadius: RADIUS.lg,
  },
  nouvelleTacheLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
  },
  plusButton: {
    backgroundColor: COLORS.primary,
    width: 30,
    height: 30,
    borderRadius: RADIUS.round,
    alignItems: "center",
    justifyContent: "center",
  },
  plusChar: {
    color: COLORS.white,
    fontSize: 20,
  },
  subtitle: {
    color: COLORS.textOnPrimaryMuted,
  },
  chevron: {
    color: COLORS.textOnPrimaryMuted,
  },
});
