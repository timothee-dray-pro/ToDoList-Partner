import { createContext, useContext, useRef, useState } from "react";
import { Animated, Modal, StyleSheet } from "react-native";
import { COLORS, RADIUS, SPACING, AppText } from "../components/ui";

const ToastContext = createContext(null);

const DUREE_PAR_DEFAUT = 3000;
const DUREE_FADE_IN = 300;
const DUREE_FADE_OUT = 400;

// Couleurs reprises du thème pour rester cohérent avec le reste de l'app
const TOAST_STYLES = {
  error: {
    background: COLORS.dangerBackground,
    border: COLORS.dangerBorder,
    text: COLORS.dangerText,
    icon: "⚠️",
  },
  success: {
    background: COLORS.successBackground,
    border: COLORS.successBorder,
    text: COLORS.successText,
    icon: "✅",
  },
  warning: {
    background: COLORS.warningBackground,
    border: COLORS.warningBorder,
    text: COLORS.warningText,
    icon: "⚠️",
  },
  info: {
    background: COLORS.primaryLight,
    border: COLORS.primary,
    text: COLORS.primaryDark,
    icon: "ℹ️",
  },
};

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null); // { message, type }
  const fadeAnim = useRef(new Animated.Value(0)).current;
  // Garde une référence à l'animation en cours pour pouvoir la stopper si un
  // nouveau toast arrive avant la fin du précédent (sinon le callback de l'ancien
  // venait effacer le nouveau toast en plein affichage).
  const animationRef = useRef(null);

  const showToast = (message, options = {}) => {
    const { type = "error", duration = DUREE_PAR_DEFAUT } = options;

    animationRef.current?.stop();

    setToast({ message, type });
    fadeAnim.setValue(0);

    animationRef.current = Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: DUREE_FADE_IN,
        useNativeDriver: true,
      }),
      Animated.delay(duration),
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: DUREE_FADE_OUT,
        useNativeDriver: true,
      }),
    ]);

    // "finished" est false si l'animation a été interrompue par un nouveau toast :
    // dans ce cas on ne vide surtout pas le state, le toast suivant est déjà affiché.
    animationRef.current.start(({ finished }) => {
      if (finished) setToast(null);
    });
  };

  const currentStyle = toast
    ? (TOAST_STYLES[toast.type] ?? TOAST_STYLES.error)
    : null;

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toast ? (
        // Le <Modal> de React Native se rend dans son propre calque natif,
        // au-dessus de tout le reste de l'app — y compris une éventuelle
        // <Modal> déjà ouverte (FormModal) et son overlay sombre. Sans ce
        // wrapper, le toast vivrait dans l'arbre React normal et se
        // retrouverait visuellement assombri sous l'overlay d'une popup.
        // transparent + pas d'overlay ici : on ne veut aucun assombrissement
        // propre au toast, juste le récupérer dans un calque au-dessus.
        <Modal transparent visible animationType="none" statusBarTranslucent>
          <Animated.View
            style={[
              styles.toast,
              {
                opacity: fadeAnim,
                backgroundColor: currentStyle.background,
                borderColor: currentStyle.border,
              },
            ]}
            pointerEvents="none"
          >
            <AppText style={[styles.toastText, { color: currentStyle.text }]}>
              {currentStyle.icon} {toast.message}
            </AppText>
          </Animated.View>
        </Modal>
      ) : null}
    </ToastContext.Provider>
  );
}

// Hook à utiliser dans n'importe quel composant/écran
export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error(
      "useToast doit être utilisé à l'intérieur d'un <ToastProvider>",
    );
  }
  return context;
}

const styles = StyleSheet.create({
  toast: {
    position: "absolute",
    bottom: SPACING.xl + 19,
    left: SPACING.lg,
    right: SPACING.lg,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    alignItems: "center",
  },
  toastText: {
    fontSize: 14,
    fontWeight: "500",
    textAlign: "center",
  },
});
