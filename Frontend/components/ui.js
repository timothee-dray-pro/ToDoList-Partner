import {
  View,
  Text,
  Pressable,
  TextInput,
  Modal,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { Skeleton as MotiSkeleton } from "moti/skeleton";

// ============================================================
// THEME
// Palette volontairement réduite : l'app avait 3 gris de bordure
// quasi identiques (#e7e6e5, #cfcfcd, #d2d2d2) et 2 styles d'input
// différents selon l'écran. On tranche pour une seule valeur de
// chaque, quitte à faire bouger très légèrement le rendu.
// ============================================================

export const COLORS = {
  // Violet de l'app
  primary: "#7F77DD",
  primaryDark: "#534ab7", // bannières, boutons pleins pressés
  primaryPressed: "#6c63c9", // état pressed d'un bouton violet
  primaryLight: "#eeedfe", // fonds légers (pills, icônes, badges)
  primarySoft: "#f7f6ff", // fond d'une tâche cochée

  white: "#ffffff",
  background: "#f2f2f2", // fond des écrans

  // Texte : 3 niveaux, pas plus
  text: "#2d2a4a", // titre / texte principal
  textSecondary: "#6b6880", // labels, texte de support
  textMuted: "#9e99b5", // heures, hints, "Annuler"
  textOnPrimary: "#ffffff",
  textOnPrimaryMuted: "#dddbf6", // sous-titre dans un header violet

  // Une seule bordure, une seule bordure "pressée"
  border: "#e0dfe4",
  pressed: "#eceaf5", // fond d'un élément blanc pressé (plus doux que #bbb8b8)

  danger: "#df2b03",
  dangerBackground: "#FCEBEB",
  dangerBorder: "#F09595",
  dangerText: "#A32D2D",

  success: "#1D9E75",
  successBackground: "#e1f6ef",
  successBorder: "#8FD8A8",
  successText: "#105546",

  warning: "#F59E0B",
  warningBackground: "#FEF3C7",
  warningBorder: "#FDE68A",
  warningText: "#92400E",
};

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20, // le fond d'écran qui remonte sur le header (CustomRecompense, Profil)
  round: 999,
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 20,
  xl: 30,
};

// ============================================================
// AppText
// 5 variantes au lieu de 7 : "caption" et "muted" faisaient doublon,
// "label" ne servait qu'à un écran.
//
// - title    : grand titre (blanc dans un header violet, sombre ailleurs)
// - heading  : titre de section / de modale
// - body     : texte courant
// - label    : label de champ ou de section ("NOM", "Jour")
// - caption  : texte discret (heures, hints, "Annuler")
//
// Le "onDark" bascule la couleur pour les headers violets, au lieu de
// forcer un color: white en inline à chaque fois.
// ============================================================

const TEXT_VARIANTS = {
  title: { fontSize: 30, fontWeight: "600", color: COLORS.text },
  heading: { fontSize: 18, fontWeight: "600", color: COLORS.text },
  body: { fontSize: 15, fontWeight: "400", color: COLORS.text },
  label: { fontSize: 14, fontWeight: "600", color: COLORS.textSecondary },
  caption: { fontSize: 12, fontWeight: "400", color: COLORS.textMuted },
};

const TEXT_VARIANTS_ON_DARK = {
  title: { color: COLORS.textOnPrimary },
  heading: { color: COLORS.textOnPrimary },
  body: { color: COLORS.textOnPrimaryMuted },
  label: { color: COLORS.textOnPrimaryMuted },
  caption: { color: COLORS.textOnPrimaryMuted },
};

// Usage : <AppText variant="title" onDark>Nouvelle tâche</AppText>
export function AppText({
  variant = "body",
  onDark = false,
  style,
  children,
  ...props
}) {
  return (
    <Text
      style={[
        TEXT_VARIANTS[variant],
        onDark && TEXT_VARIANTS_ON_DARK[variant],
        style,
      ]}
      {...props}
    >
      {children}
    </Text>
  );
}

// ============================================================
// Button
// primary = violet plein → action principale de l'écran
//   ("Se connecter", "Ajouter la tâche", "Créer mon compte")
// secondary = blanc à bordure → action secondaire
//   ("Personnaliser mes récompenses", "Se déconnecter", "Obtenir")
// danger = rouge → action destructive
//
// Avant, TOUT était en blanc à bordure : rien ne distinguait
// visuellement l'action principale du reste.
// ============================================================

const BUTTON_VARIANTS = {
  primary: {
    base: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
    pressed: {
      backgroundColor: COLORS.primaryPressed,
      borderColor: COLORS.primaryPressed,
    },
    textColor: COLORS.white,
  },
  secondary: {
    base: { backgroundColor: COLORS.white, borderColor: COLORS.border },
    pressed: { backgroundColor: COLORS.pressed },
    textColor: COLORS.text,
  },
  danger: {
    base: { backgroundColor: COLORS.danger, borderColor: COLORS.danger },
    pressed: { backgroundColor: "#b32302", borderColor: "#b32302" },
    textColor: COLORS.white,
  },
};

export function Button({
  label,
  onPress,
  variant = "primary",
  disabled = false,
  loading = false,
  icon,
  style,
}) {
  const isDisabled = disabled || loading;
  const variantStyle = BUTTON_VARIANTS[variant];

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.button,
        variantStyle.base,
        pressed && !isDisabled && variantStyle.pressed,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variantStyle.textColor} />
      ) : (
        <View style={styles.buttonContent}>
          {icon}
          <Text style={[styles.buttonLabel, { color: variantStyle.textColor }]}>
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

// ============================================================
// IconButton
// Le rond avec une icône dedans : bouton "<" du header, avatar,
// boutons éditer/supprimer d'une récompense.
// ============================================================

export function IconButton({
  children,
  onPress,
  size = 40,
  color = COLORS.primary,
  style,
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.iconButton,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
        },
        pressed && styles.iconButtonPressed,
        style,
      ]}
    >
      {children}
    </Pressable>
  );
}

// ============================================================
// Card
// Le conteneur blanc à bordure ("contenair") de Recompenses/Profil.
// padded={false} pour les cartes dont les enfants gèrent leur padding
// (ex: la liste de champs de Profil, séparés par des bordures).
// ============================================================

export function Card({ children, style, padded = true }) {
  return (
    <View style={[styles.card, padded && styles.cardPadded, style]}>
      {children}
    </View>
  );
}

// ============================================================
// TextField
// Un seul style d'input pour toute l'app (avant : bordure #e7e6e5 +
// fond blanc sur AddTask, bordure #cfcfcd + fond gris sur Signin
// et Recompenses).
// ============================================================

export function TextField({ label, style, ...inputProps }) {
  return (
    <View style={styles.field}>
      {label ? <AppText variant="label">{label}</AppText> : null}
      <TextInput
        style={[styles.input, style]}
        placeholderTextColor={COLORS.textMuted}
        {...inputProps}
      />
    </View>
  );
}

// ============================================================
// Badge
// Pastille de statut / compteur.
// Pas d'alignSelf en dur : c'est au parent de décider, sinon le badge
// casse dès qu'on le met dans une ligne flex (cas de Profil).
// ============================================================

const BADGE_TONES = {
  neutral: { backgroundColor: COLORS.primaryLight, color: COLORS.primaryDark },
  success: {
    backgroundColor: COLORS.successBackground,
    color: COLORS.successText,
  },
  danger: {
    backgroundColor: COLORS.dangerBackground,
    color: COLORS.dangerText,
  },
};

export function Badge({ children, tone = "neutral", style }) {
  const toneStyle = BADGE_TONES[tone];

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: toneStyle.backgroundColor },
        style,
      ]}
    >
      <Text style={[styles.badgeText, { color: toneStyle.color }]}>
        {children}
      </Text>
    </View>
  );
}

// ============================================================
// ============================================================
// Skeleton
// Placeholder animé (effet de pulsation) affiché à la place d'un contenu
// pas encore chargé, façon Netflix. Volontairement générique : ce composant
// ne sait rien du contexte de l'app — c'est à l'écran appelant de lui dire
// quand afficher le faux contenu via le prop "show" (ex: show={!isReady}).
//
// - show={true}  : affiche un bloc gris qui pulse, à la taille donnée
// - show={false} : affiche directement les children (le vrai contenu)
// ============================================================

export function Skeleton({
  show,
  width,
  height = 16,
  radius = RADIUS.sm,
  colorMode = "light",
  colors,
  backgroundColor,
  style,
  children,
}) {
  return (
    <MotiSkeleton
      show={show}
      colorMode={colorMode}
      colors={colors}
      backgroundColor={backgroundColor}
      width={width}
      height={height}
      radius={radius}
    >
      {style ? <View style={style}>{children}</View> : children}
    </MotiSkeleton>
  );
}

// Palette de skeleton à utiliser sur les fonds violets (headers, bandeaux).
// Le colorMode "dark" de Moti donne un gris anthracite qui jure avec le violet :
// on passe donc directement nos propres teintes.
export const SKELETON_ON_PRIMARY = {
  colors: [COLORS.primaryDark, COLORS.primaryPressed, COLORS.primaryDark],
  backgroundColor: COLORS.primaryDark,
};

// ============================================================
// ScreenHeader
// Le bandeau violet de haut d'écran, présent sur TOUS les écrans
// (avec ou sans bouton retour, avec ou sans sous-titre). C'était
// recopié à chaque fois avec une hauteur/alignement légèrement
// différent selon l'écran.
// ============================================================

export function ScreenHeader({
  title,
  subtitle,
  onBack,
  right,
  loading = false,
  style,
}) {
  return (
    <View style={[styles.header, style]}>
      <View style={styles.headerRow}>
        {onBack ? (
          <Pressable onPress={onBack} hitSlop={10}>
            <AppText variant="body" onDark>
              {"< Retour"}
            </AppText>
          </Pressable>
        ) : null}
        {right ?? null}
      </View>

      {/* alignItems: flex-start — sans ça, le skeleton se centre au lieu de
          rester calé à gauche comme le texte qu'il remplace.
          SKELETON_ON_PRIMARY — le header est violet, les gris de Moti y jurent. */}
      <View style={styles.headerSkeletonWrapper}>
        <Skeleton
          show={loading}
          width={300}
          height={60}
          {...SKELETON_ON_PRIMARY}
        >
          <AppText variant="title" onDark>
            {title}
          </AppText>
        </Skeleton>
      </View>

      {subtitle ? (
        <View style={styles.headerSkeletonWrapper}>
          <Skeleton
            show={loading}
            width={150}
            height={16}
            {...SKELETON_ON_PRIMARY}
          >
            <AppText variant="body" onDark>
              {subtitle}
            </AppText>
          </Skeleton>
        </View>
      ) : null}
    </View>
  );
}

// ============================================================
// ScreenBody
// Le fond d'écran qui remonte légèrement sur le header, avec les coins
// arrondis (CustomRecompense, Profil avaient chacun leur copie identique
// de ce style). Enveloppe directement un ScrollView pour éviter d'avoir
// à ré-empiler View + ScrollView + style à chaque écran.
// ============================================================

export function ScreenBody({
  children,
  contentContainerStyle,
  style,
  ...scrollViewProps
}) {
  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      style={[styles.screenBody, style]}
      contentContainerStyle={[styles.screenBodyContent, contentContainerStyle]}
      {...scrollViewProps}
    >
      {children}
    </ScrollView>
  );
}

// ============================================================
// FormModal
// Consolide le pattern overlay/popup/annuler copié 5 fois
// (Profil x3, Selector, Task).
//
// Le bouton de validation n'est plus imposé : on passe des "actions"
// pour pouvoir en mettre plusieurs (ex: Supprimer + Enregistrer).
// Par défaut, un seul bouton primary + un lien "Annuler".
// ============================================================

export function FormModal({
  visible,
  title,
  onClose,
  onSubmit,
  submitLabel = "Enregistrer",
  submitVariant = "primary",
  actions,
  children,
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.popup}>
          <AppText variant="heading">{title}</AppText>

          {children}

          {actions ?? (
            <Button
              label={submitLabel}
              onPress={onSubmit}
              variant={submitVariant}
            />
          )}

          <Pressable onPress={onClose}>
            <AppText variant="caption" style={styles.cancel}>
              Annuler
            </AppText>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

// ============================================================
// Styles
// ============================================================

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderWidth: 1,
    borderRadius: RADIUS.md,
  },
  buttonLabel: {
    fontSize: 17,
    fontWeight: "600",
  },
  buttonContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
  },
  disabled: {
    opacity: 0.5,
  },
  iconButton: {
    alignItems: "center",
    justifyContent: "center",
  },
  iconButtonPressed: {
    opacity: 0.7,
  },
  card: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.white,
  },
  cardPadded: {
    padding: SPACING.lg,
    gap: SPACING.lg,
  },
  field: {
    gap: SPACING.sm,
  },
  input: {
    backgroundColor: COLORS.white,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    fontSize: 16,
    color: COLORS.text,
  },
  badge: {
    borderRadius: RADIUS.round,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  badgeText: {
    fontSize: 13,
    fontWeight: "600",
  },
  header: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.xl,
    paddingTop: 60,
    paddingBottom: SPACING.xl,
    gap: SPACING.xs,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 24,
  },
  headerSkeletonWrapper: {
    alignItems: "flex-start",
  },
  screenBody: {
    backgroundColor: COLORS.background,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    marginTop: -SPACING.lg,
  },
  screenBodyContent: {
    padding: SPACING.xl,
    paddingBottom: 50,
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  popup: {
    width: 300,
    padding: SPACING.lg,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    gap: SPACING.md,
  },
  cancel: {
    textAlign: "center",
  },
});
