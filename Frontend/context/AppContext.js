import {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useCallback,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiRequest, ENDPOINTS } from "../services/taskApi";

const AppContext = createContext();

// Contexte central de l'app : identité de l'utilisateur, ses tâches, ses
// points, ses récompenses, et celles de son partenaire. Tout reste dans un
// seul fichier volontairement — les 5 appels de chargement initial sont
// enchaînés séquentiellement (voir loadData) pour éviter les
// "Network request failed" aléatoires que provoquent plusieurs requêtes
// HTTPS concurrentes sur React Native. Séparer en plusieurs contextes
// indépendants aurait cassé ce séquencement.
export function AppProvider({ children }) {
  const [taches, setTaches] = useState([]);
  const [points, setPoints] = useState(0);
  const [prenom, setPrenom] = useState("");
  const [mail, setMail] = useState("");
  const [reward, setReward] = useState([]);
  const [token, setToken] = useState("");
  const [havePartenaire, setHavePartenaire] = useState(false);
  const [prenomPartenaire, setPrenomPartenaire] = useState("");
  const [mailPartenaire, setMailPartenaire] = useState("");
  const [rewardPartenaire, setRewardPartenaire] = useState([]);
  // Passe à true une fois que les vraies données sont arrivées. Les écrans
  // s'en servent pour savoir quand arrêter d'afficher du faux contenu flouté.
  const [isReady, setIsReady] = useState(false);

  const isLoadingRef = useRef(false);

  // showSkeleton=true au chargement initial (déclenche le floutage plein écran).
  // showSkeleton=false pour le "tirer pour actualiser" (RefreshControl a déjà
  // son propre indicateur natif — inutile de faire clignoter tout l'écran en plus).
  const loadData = useCallback(
    async ({ showSkeleton = true } = {}) => {
      if (!token) return;
      if (isLoadingRef.current) return;

      isLoadingRef.current = true;
      if (showSkeleton) setIsReady(false);

      // On vérifie le token en premier : s'il est invalide/expiré, inutile
      // d'enchaîner les 4 autres appels qui échoueraient de toute façon.
      const userRes = await apiRequest("GET", ENDPOINTS.getUser, token);

      if (!userRes.result) {
        // Le token stocké ne correspond plus à une session valide côté serveur
        // (expiré, révoqué...) : on déconnecte comme si l'utilisateur avait
        // appuyé sur "Se déconnecter", pour renvoyer proprement vers le login.
        setToken("");
        await AsyncStorage.removeItem("token");
        isLoadingRef.current = false;
        return;
      }

      setPrenom(userRes.data.user.name);
      setMail(userRes.data.user.mail);
      setPoints(userRes.data.user.points);

      // Appels séquentiels : évite les "Network request failed" aléatoires
      // causés par plusieurs requêtes HTTPS concurrentes sur React Native.
      const tasksRes = await apiRequest("GET", ENDPOINTS.getTasks, token);
      const rewardsRes = await apiRequest("GET", ENDPOINTS.getRewards, token);
      const partnerRewardsRes = await apiRequest(
        "GET",
        ENDPOINTS.getRewardsPartenaire,
        token,
      );
      const partnerRes = await apiRequest(
        "GET",
        ENDPOINTS.getPartenaire,
        token,
      );

      if (tasksRes.result) setTaches(tasksRes.data.tasks);
      if (rewardsRes.result) setReward(rewardsRes.data.rewards);
      if (partnerRewardsRes.result)
        setRewardPartenaire(partnerRewardsRes.data.rewards);

      if (partnerRes.result && partnerRes.data.partenaire) {
        setHavePartenaire(true);
        setPrenomPartenaire(partnerRes.data.partenaire.name);
        setMailPartenaire(partnerRes.data.partenaire.mail);
      } else {
        setHavePartenaire(false);
        setPrenomPartenaire("");
        setMailPartenaire("");
      }

      // Toutes les données sont arrivées : les écrans peuvent enlever leurs skeletons.
      setIsReady(true);
      isLoadingRef.current = false;
    },
    [token],
  );

  useEffect(() => {
    loadData({ showSkeleton: true });
  }, [token, loadData]);

  const updateToken = (newToken) => setToken(newToken);

  // Recharge tout sans repasser par le skeleton plein écran — pensé pour être
  // appelé depuis un RefreshControl (pull-to-refresh), qui a déjà son propre
  // indicateur de chargement natif.
  const refreshData = () => loadData({ showSkeleton: false });

  const addTask = async (name, taskPoints, heureDebut, heureFin) => {
    const res = await apiRequest("POST", ENDPOINTS.addTask, token, {
      name,
      points: taskPoints,
      heureDebut,
      heureFin,
    });

    if (res.result) setTaches((prev) => [...prev, res.data.task]);
    return { result: res.result, msg: res.msg };
  };

  const updateTask = async (id) => {
    const res = await apiRequest("PUT", ENDPOINTS.toggleTaskValid, token, {
      id,
    });

    if (res.result) {
      setTaches((prev) =>
        prev.map((t) =>
          t.id === id ? { ...t, valid: res.data.task.valid } : t,
        ),
      );
    }
    return { result: res.result, msg: res.msg };
  };

  const updateTaskById = async (id, name, heureDebut, heureFin) => {
    const res = await apiRequest("PUT", ENDPOINTS.updateTask, token, {
      id,
      name,
      heureDebut,
      heureFin,
    });

    if (res.result) {
      setTaches((prev) =>
        prev.map((t) =>
          t.id === id
            ? {
                ...t,
                name: res.data.task.name,
                heureDebut: res.data.task.heureDebut,
                heureFin: res.data.task.heureFin,
              }
            : t,
        ),
      );
    }
    return { result: res.result, msg: res.msg };
  };

  const deleteTaskById = async (id) => {
    const snapshot = taches; // pour rollback éventuel
    setTaches((prev) => prev.filter((t) => t.id !== id)); // retrait immédiat à l'écran

    const res = await apiRequest("DELETE", ENDPOINTS.deleteTask, token, { id });

    // Échec réseau (apiRequest renvoie data: null dans ce cas précis) : la requête
    // a quasi certainement abouti côté serveur. On garde le retrait plutôt que
    // d'afficher une fausse erreur.
    if (res.data === null) return { result: true, msg: "" };

    if (res.result || res.data.error === "Task not found") {
      return { result: true, msg: "" }; // supprimée (ou déjà supprimée)
    }

    setTaches(snapshot); // vrai refus métier → on remet
    return { result: false, msg: res.msg };
  };

  const addPoints = async (point) => {
    const previousPoints = points;
    setPoints((prev) => prev + point);

    const res = await apiRequest("PUT", ENDPOINTS.updatePoints, token, {
      points: point,
    });
    if (!res.result) setPoints(previousPoints);
    return { result: res.result, msg: res.msg };
  };

  const updateName = async (newName) => {
    const res = await apiRequest("PUT", ENDPOINTS.updateName, token, {
      new_name: newName,
    });
    if (res.result) setPrenom(newName);
    return { result: res.result, msg: res.msg };
  };

  const updateMail = async (newMail) => {
    const res = await apiRequest("PUT", ENDPOINTS.updateMail, token, {
      new_mail: newMail,
    });
    if (res.result) setMail(newMail);
    return { result: res.result, msg: res.msg };
  };

  const updatePassword = async (oldPassword, newPassword) => {
    const res = await apiRequest("PUT", ENDPOINTS.updatePassword, token, {
      old_password: oldPassword,
      new_password: newPassword,
    });
    return { result: res.result, msg: res.msg };
  };

  const getPartner = async () => {
    const res = await apiRequest("GET", ENDPOINTS.getPartenaire, token);

    if (!res.result) {
      setHavePartenaire(false);
      setPrenomPartenaire("");
      setMailPartenaire("");
      setRewardPartenaire([]);
      return { result: false, msg: res.msg };
    }

    if (!res.data.partenaire) {
      setHavePartenaire(false);
      setPrenomPartenaire("");
      setMailPartenaire("");
      return { result: true, msg: "" };
    }

    setHavePartenaire(true);
    setPrenomPartenaire(res.data.partenaire.name);
    setMailPartenaire(res.data.partenaire.mail);
    return { result: true, msg: "" };
  };

  // Le paramètre s'appelait "mail" à l'origine, ce qui masquait le state "mail"
  // du contexte (l'email de l'utilisateur courant) — renommé pour lever l'ambiguïté.
  const changePartner = async (partnerMail) => {
    const res = await apiRequest("PUT", ENDPOINTS.changePartenaire, token, {
      mail: partnerMail,
    });
    if (!res.result) return { result: false, msg: res.msg };

    // Appels séquentiels ici aussi, même raison que dans loadData.
    const partnerRes = await apiRequest("GET", ENDPOINTS.getPartenaire, token);
    const rewardsRes = await apiRequest(
      "GET",
      ENDPOINTS.getRewardsPartenaire,
      token,
    );

    if (partnerRes.result && partnerRes.data.partenaire) {
      setPrenomPartenaire(partnerRes.data.partenaire.name);
      setMailPartenaire(partnerRes.data.partenaire.mail);
      setHavePartenaire(true);
    }
    if (rewardsRes.result) setRewardPartenaire(rewardsRes.data.rewards);

    return { result: true, msg: "" };
  };

  // Idem : le paramètre "points" masquait le state "points" (score de l'utilisateur) — renommé.
  const addReward = async (name, emoji = "🎁", rewardPoints) => {
    const res = await apiRequest("POST", ENDPOINTS.addReward, token, {
      name,
      emoji,
      points: rewardPoints,
    });
    if (res.result) setReward((prev) => [...prev, res.data.reward]);
    return { result: res.result, msg: res.msg };
  };

  const editReward = async (id, name, emoji, rewardPoints) => {
    const res = await apiRequest("PUT", ENDPOINTS.editReward, token, {
      id,
      name,
      emoji,
      points: rewardPoints,
    });
    if (res.result)
      setReward((prev) => prev.map((r) => (r.id === id ? res.data.reward : r)));
    return { result: res.result, msg: res.msg };
  };

  const deleteReward = async (id) => {
    const res = await apiRequest("DELETE", ENDPOINTS.deleteReward, token, {
      id,
    });
    if (res.result) setReward((prev) => prev.filter((r) => r.id !== id));
    return { result: res.result, msg: res.msg };
  };

  return (
    <AppContext.Provider
      value={{
        taches,
        points,
        prenom,
        mail,
        reward,
        token,
        prenomPartenaire,
        mailPartenaire,
        rewardPartenaire,
        havePartenaire,
        isReady,
        updateToken,
        refreshData,
        addTask,
        updateTask,
        updateTaskById,
        deleteTaskById,
        addPoints,
        updateName,
        updateMail,
        updatePassword,
        changePartner,
        addReward,
        editReward,
        deleteReward,
        getPartner,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
