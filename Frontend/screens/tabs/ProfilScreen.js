import { useEffect, useState } from "react";
import { Pressable, StyleSheet, View, RefreshControl } from "react-native";
import FontAwesome from "react-native-vector-icons/FontAwesome";
import { useApp } from "../../context/AppContext";
import { useToast } from "../../context/ToastContext";
import {
  isValidEmail,
  getPasswordError,
  MOT_DE_PASSE_LONGUEUR_MAX,
} from "../../utils/validators";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  COLORS,
  RADIUS,
  SPACING,
  AppText,
  Badge,
  Button,
  Card,
  FormModal,
  TextField,
  ScreenBody,
  Skeleton,
  SKELETON_ON_PRIMARY,
} from "../../components/ui";

const PRENOM_LONGUEUR_MAX = 30;

// Une ligne d'information du bloc "Mes informations" (prénom, email, mot de passe)
function ChampProfil({ emoji, label, value, onEdit, loading = false, style }) {
  return (
    <View style={[styles.champ, style]}>
      <View style={styles.champLeft}>
        <View style={styles.champEmoji}>
          <AppText style={styles.champEmojiChar}>{emoji}</AppText>
        </View>
        <View>
          <AppText variant="body" style={styles.champLabel}>
            {label}
          </AppText>
          <Skeleton show={loading} width={160} height={17}>
            <AppText variant="caption">{value}</AppText>
          </Skeleton>
        </View>
      </View>

      <Pressable onPress={onEdit} hitSlop={8}>
        <AppText variant="label" style={styles.lienModifier}>
          Modifier
        </AppText>
      </Pressable>
    </View>
  );
}

export default function ProfilScreen({ navigation }) {
  const [modalPartenaire, setModalPartenaire] = useState(false);
  const [modalPrenom, setModalPrenom] = useState(false);
  const [modalMail, setModalMail] = useState(false);
  const [modalPassword, setModalPassword] = useState(false);

  const [mailNewPartenaire, setMailNewPartenaire] = useState("");
  const [newPrenom, setNewPrenom] = useState("");
  const [newMail, setNewMail] = useState("");

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const {
    token,
    updateToken,
    prenom,
    mail,
    prenomPartenaire,
    mailPartenaire,
    havePartenaire,
    changePartner,
    updateName,
    updateMail,
    updatePassword,
    isReady,
    refreshData,
  } = useApp();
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

  const handleChangePartner = async () => {
    const mailSaisi = mailNewPartenaire.trim();

    if (!mailSaisi) {
      showToast("Veuillez entrer l'email de votre partenaire.");
      return;
    }
    if (!isValidEmail(mailSaisi)) {
      showToast("L'adresse email n'est pas valide.");
      return;
    }

    const res = await changePartner(mailSaisi);
    if (res && res.result === false) {
      showToast(res.msg ?? "Impossible d'ajouter ce partenaire.");
      return;
    }

    setModalPartenaire(false);
    setMailNewPartenaire("");
    showToast("Partenaire mis à jour !", { type: "success", duration: 2000 });
  };

  const handleUpdatePrenom = async () => {
    if (!newPrenom.trim()) {
      showToast("Le prénom ne peut pas être vide.");
      return;
    }
    if (newPrenom.length > PRENOM_LONGUEUR_MAX) {
      showToast(
        `Le prénom ne peut pas dépasser ${PRENOM_LONGUEUR_MAX} caractères.`,
      );
      return;
    }

    const res = await updateName(newPrenom);
    if (res && res.result === false) {
      showToast(res.msg ?? "Impossible de modifier le prénom.");
      return;
    }

    setModalPrenom(false);
    showToast("Prénom mis à jour !", { type: "success", duration: 2000 });
  };

  const handleUpdateMail = async () => {
    const mailSaisi = newMail.trim();

    if (!mailSaisi) {
      showToast("L'email ne peut pas être vide.");
      return;
    }
    if (!isValidEmail(mailSaisi)) {
      showToast("L'adresse email n'est pas valide.");
      return;
    }

    const res = await updateMail(mailSaisi);
    if (res && res.result === false) {
      showToast(res.msg ?? "Impossible de modifier l'email.");
      return;
    }

    setModalMail(false);
    showToast("Email mis à jour !", { type: "success", duration: 2000 });
  };

  const fermerModalPassword = () => {
    setModalPassword(false);
    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  const handleUpdatePassword = async () => {
    if (!oldPassword.trim()) {
      showToast("Veuillez entrer votre ancien mot de passe.");
      return;
    }

    // Même règle qu'à l'inscription (majuscule, chiffre, caractère spécial...)
    const erreurMotDePasse = getPasswordError(newPassword);
    if (erreurMotDePasse) {
      showToast(erreurMotDePasse);
      return;
    }

    if (newPassword !== confirmPassword) {
      showToast("Les nouveaux mots de passe ne correspondent pas.");
      return;
    }

    const res = await updatePassword(oldPassword, newPassword);
    if (res && res.result === false) {
      showToast(res.msg ?? "Impossible de modifier le mot de passe.");
      return;
    }

    fermerModalPassword();
    showToast("Mot de passe mis à jour !", { type: "success", duration: 2000 });
  };

  const logout = async () => {
    await updateToken("");
    await AsyncStorage.removeItem("token");
    navigation.replace("Authentification");
  };

  const prenomCapitalise = prenom
    ? prenom[0].toUpperCase() + prenom.slice(1)
    : "";

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <Skeleton
            show={!isReady}
            width={70}
            height={70}
            radius="round"
            {...SKELETON_ON_PRIMARY}
          >
            <View style={styles.avatar}>
              <AppText variant="title" onDark style={styles.avatarChar}>
                {prenom?.[0]?.toUpperCase() ?? ""}
              </AppText>
            </View>
          </Skeleton>
          <View style={styles.headerTexts}>
            <Skeleton
              show={!isReady}
              width={140}
              height={20}
              {...SKELETON_ON_PRIMARY}
            >
              <AppText variant="heading" onDark>
                {prenomCapitalise}
              </AppText>
            </Skeleton>
            <Skeleton
              show={!isReady}
              width={210}
              height={20}
              {...SKELETON_ON_PRIMARY}
            >
              <AppText variant="body" onDark>
                {mail}
              </AppText>
            </Skeleton>
          </View>
        </View>
      </View>

      <ScreenBody
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.primary}
          />
        }
      >
        {/* Mes informations */}
        <View style={styles.section}>
          <AppText variant="label">MES INFORMATIONS</AppText>

          <Card padded={false}>
            <ChampProfil
              emoji="✒️"
              label="Prénom"
              value={prenom}
              loading={!isReady}
              style={styles.champBordered}
              onEdit={() => {
                setNewPrenom(prenom);
                setModalPrenom(true);
              }}
            />
            <ChampProfil
              emoji="＠"
              label="Email"
              value={mail}
              loading={!isReady}
              style={styles.champBordered}
              onEdit={() => {
                setNewMail(mail);
                setModalMail(true);
              }}
            />
            <ChampProfil
              emoji="🔒"
              label="Mot de passe"
              value="••••••••"
              onEdit={() => setModalPassword(true)}
            />
          </Card>
        </View>

        {/* Mon partenaire */}
        <View style={styles.section}>
          <AppText variant="label">MON PARTENAIRE</AppText>

          <Card>
            <View style={styles.partenaireRow}>
              {!isReady ? (
                <View style={styles.partenaireInfo}>
                  <Skeleton show width={40} height={40} radius="round" />
                  <View style={styles.partenaireTexts}>
                    <Skeleton show width={100} height={16} />
                    <Skeleton show width={140} height={12} />
                  </View>
                </View>
              ) : havePartenaire ? (
                <View style={styles.partenaireInfo}>
                  <View style={styles.partenaireAvatar}>
                    <AppText style={styles.partenaireAvatarChar}>
                      {prenomPartenaire?.[0]?.toUpperCase()}
                    </AppText>
                  </View>
                  <View>
                    <AppText variant="body" style={styles.champLabel}>
                      {prenomPartenaire}
                    </AppText>
                    <AppText variant="caption">{mailPartenaire}</AppText>
                  </View>
                </View>
              ) : (
                <AppText variant="heading">Pas de partenaire</AppText>
              )}

              <Skeleton show={!isReady} width={55} height={24} radius="round">
                <Badge tone={havePartenaire ? "success" : "danger"}>
                  {havePartenaire ? "Lié ✔" : "Lié ✘"}
                </Badge>
              </Skeleton>
            </View>

            <Button
              label={
                havePartenaire
                  ? "Changer de partenaire"
                  : "Ajouter un partenaire"
              }
              onPress={() => setModalPartenaire(true)}
              variant="secondary"
            />
          </Card>
        </View>

        <Button
          label="Personnaliser mes récompenses"
          icon={<FontAwesome name="star" size={16} color={COLORS.text} />}
          onPress={() => navigation.push("CustomRecompense")}
          variant="secondary"
          style={styles.rewardButton}
        />

        {/* Compte */}
        <View style={styles.section}>
          <AppText variant="label">COMPTE</AppText>
          <Button label="Se déconnecter" onPress={logout} variant="secondary" />
        </View>
      </ScreenBody>

      {/* Modales */}
      <FormModal
        visible={modalPrenom}
        title="Modifier le prénom"
        onClose={() => setModalPrenom(false)}
        onSubmit={handleUpdatePrenom}
      >
        <TextField
          value={newPrenom}
          onChangeText={setNewPrenom}
          placeholder="Nouveau prénom"
          autoCapitalize="words"
          maxLength={PRENOM_LONGUEUR_MAX}
        />
      </FormModal>

      <FormModal
        visible={modalMail}
        title="Modifier l'email"
        onClose={() => setModalMail(false)}
        onSubmit={handleUpdateMail}
      >
        <TextField
          value={newMail}
          onChangeText={setNewMail}
          placeholder="Nouvel email"
          keyboardType="email-address"
          autoCorrect={false}
          autoCapitalize="none"
        />
      </FormModal>

      <FormModal
        visible={modalPassword}
        title="Modifier le mot de passe"
        onClose={fermerModalPassword}
        onSubmit={handleUpdatePassword}
      >
        <TextField
          value={oldPassword}
          onChangeText={setOldPassword}
          placeholder="Ancien mot de passe"
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          maxLength={MOT_DE_PASSE_LONGUEUR_MAX}
        />
        <TextField
          value={newPassword}
          onChangeText={setNewPassword}
          placeholder="Nouveau mot de passe"
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          maxLength={MOT_DE_PASSE_LONGUEUR_MAX}
        />
        <TextField
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          placeholder="Confirmer le nouveau mot de passe"
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          maxLength={MOT_DE_PASSE_LONGUEUR_MAX}
        />
      </FormModal>

      <FormModal
        visible={modalPartenaire}
        title="Ajouter l'email de votre partenaire"
        onClose={() => setModalPartenaire(false)}
        onSubmit={handleChangePartner}
        submitLabel="+ Ajouter"
      >
        <TextField
          value={mailNewPartenaire}
          onChangeText={setMailNewPartenaire}
          placeholder="Entrez le mail"
          keyboardType="email-address"
          autoCorrect={false}
          autoCapitalize="none"
        />
      </FormModal>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 150,
    backgroundColor: COLORS.primary,
    justifyContent: "flex-end",
    padding: SPACING.xl,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.lg,
  },
  headerTexts: {
    gap: SPACING.xs,
    alignItems: "flex-start",
  },
  avatar: {
    backgroundColor: COLORS.primaryDark,
    height: 70,
    width: 70,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: RADIUS.round,
  },
  avatarChar: {
    fontSize: 26,
  },
  section: {
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  champ: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: SPACING.lg,
  },
  champBordered: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  champLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
  },
  champEmoji: {
    backgroundColor: COLORS.primaryLight,
    height: 40,
    width: 40,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: RADIUS.sm,
  },
  champEmojiChar: {
    fontSize: 20,
  },
  champLabel: {
    fontWeight: "600",
  },
  lienModifier: {
    color: COLORS.primary,
  },
  partenaireRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  partenaireInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
  },
  partenaireTexts: {
    gap: SPACING.xs,
    alignItems: "flex-start",
  },
  partenaireAvatar: {
    backgroundColor: COLORS.primaryLight,
    height: 40,
    width: 40,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: RADIUS.round,
  },
  partenaireAvatarChar: {
    color: COLORS.primaryDark,
    fontSize: 18,
    fontWeight: "600",
  },
  rewardButton: {
    marginBottom: SPACING.lg,
  },
});
