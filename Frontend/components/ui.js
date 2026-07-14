import {
  View,
  Text,
  Pressable,
  TextInput,
  Modal,
  ActivityIndicator,
  StyleSheet,
} from "react-native";

export const COLORS = {
  // Violet de l'app
  primary: "#7F77DD",
  primaryDark: "#534ab7", // bannières, boutons pleins pressés
  primaryPressed: "#6c63c9", // état pressed d'un bouton violet
  primaryLight: "#eeedfe", // fonds légers (pills, icônes, badges)
  primarySoft: "#f7f6ff", // fond d'une tâche cochée

  white: "#ffffff",
  background: "#f2f2f2", // fond des écrans

  // Texte : 3 niveaux
  text: "#2d2a4a", // titre / texte principal
  textSecondary: "#6b6880", // labels, texte de support
  textMuted: "#9e99b5", // heures, hints, "Annuler"
  textOnPrimary: "#ffffff",
  textOnPrimaryMuted: "#dddbf6", // sous-titre dans un header violet

  // Une seule bordure
  border: "#e0dfe4",
  pressed: "#eceaf5",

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
  round: 999,
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 20,
  xl: 30,
};

// Text variants : titre, sous-titre, corps de texte, label, caption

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

// Button variants : primary, secondary, danger. Chaque variante a un fond, une bordure et une couleur de texte.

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

// IconButton : un bouton rond <. Le parent décide de la couleur et de la taille.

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

// Card : un conteneur avec fond blanc, bordure et coins arrondis. Par défaut, il a un padding et un gap, mais on peut le désactiver.

export function Card({ children, style, padded = true }) {
  return (
    <View style={[styles.card, padded && styles.cardPadded, style]}>
      {children}
    </View>
  );
}

// TextField : un champ de saisie avec label et style standardisé. Le parent peut passer des props supplémentaires à TextInput.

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

// Badge : un petit label coloré, pour indiquer un statut ou une catégorie. Le parent choisit le "tone" (neutral, success, danger, warning) et peut passer un style supplémentaire.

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

// ScreenHeader : un header violet avec titre, sous-titre et bouton retour. Le parent peut passer un composant à droite (ex: un bouton "Modifier").

export function ScreenHeader({ title, subtitle, onBack, right, style }) {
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

      <AppText variant="title" onDark>
        {title}
      </AppText>
      {subtitle ? (
        <AppText variant="body" onDark>
          {subtitle}
        </AppText>
      ) : null}
    </View>
  );
}

// FormModal : un modal avec titre, contenu et bouton d'action. Le parent peut passer un composant "actions" pour remplacer le bouton par défaut.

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
    minHeight: 180,
    maxHeight: 180,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 24,
    maxHeight: 24,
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
