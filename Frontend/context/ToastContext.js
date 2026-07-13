import { createContext, useContext, useRef, useState } from "react";
import { Animated, Text, StyleSheet } from "react-native";

const ToastContext = createContext(null);

// Styles selon le type de toast (personnalisable / extensible facilement)
const TOAST_STYLES = {
  error: {
    background: "#FCEBEB",
    border: "#F09595",
    text: "#A32D2D",
    icon: "⚠️",
  },
  success: {
    background: "#E8F8EE",
    border: "#8FD8A8",
    text: "#1E7A3C",
    icon: "✅",
  },
  warning: {
    background: "#FFF6E5",
    border: "#F5C875",
    text: "#8A5B00",
    icon: "⚠️",
  },
  info: {
    background: "#EEEDFE",
    border: "#9992e5",
    text: "#4B4699",
    icon: "ℹ️",
  },
};

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null); // { message, type }
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const timeoutRef = useRef(null);

  const showToast = (message, options = {}) => {
    const { type = "error", duration = 3000 } = options;

    // Si un toast est déjà affiché, on annule son timer avant d'en relancer un
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    setToast({ message, type });

    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.delay(duration),
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start(() => setToast(null));
  };

  const currentStyle = toast
    ? (TOAST_STYLES[toast.type] ?? TOAST_STYLES.error)
    : null;

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toast ? (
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
          <Text style={[styles.toastText, { color: currentStyle.text }]}>
            {currentStyle.icon} {toast.message}
          </Text>
        </Animated.View>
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
    bottom: 30,
    left: 20,
    right: 20,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    zIndex: 99,
    alignItems: "center",
  },
  toastText: {
    fontSize: 14,
    fontWeight: "500",
    textAlign: "center",
  },
});
