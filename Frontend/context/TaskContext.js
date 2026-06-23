import { createContext, useContext, useState, useEffect, useRef } from "react";

const TaskContext = createContext();
const url = process.env.EXPO_PUBLIC_URL_BACKEND;

const translateError = (error) => {
  const errors = {
    "Missing fields": "Tous les champs sont obligatoires.",
    "Missing token": "Session expirée, reconnecte-toi.",
    "Missing token or id": "Erreur système",
    "Missing token or new_name": "Erreur système",
    "Missing token or new_mail": "Erreur système",
    "Missing token or passwords": "Erreur système",
    "Missing token or mail": "Erreur système",
    "Missing token or points": "Erreur système",
    "Missing token, name or points": "Tous les champs sont obligatoires.",
    "Invalid token": "Session expirée, reconnecte-toi.",
    "Invalid time range": "L'heure de fin doit être après l'heure de début.",
    "Points must be > 0": "Les points doivent être supérieurs à 0.",
    "User already exists": "Un compte existe déjà avec cet email.",
    "User not found": "Aucun compte trouvé avec cet email.",
    "Wrong password": "Mot de passe incorrect.",
    "Wrong old password": "L'ancien mot de passe est incorrect.",
    "Email already in use": "Cet email est déjà utilisé.",
    "Partner not found": "Aucun utilisateur trouvé avec cet email.",
    "You cannot set yourself as partner":
      "Tu ne peux pas te mettre toi-même en partenaire.",
    "Task not found": "Tâche introuvable.",
    "Reward not found": "Récompense introuvable.",
  };
  return errors[error] || "Une erreur est survenue, réessaie plus tard.";
};

export function TaskProvider({ children }) {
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

  // Empêche loadData de tourner en parallèle si token change rapidement
  const isLoadingRef = useRef(false);

  useEffect(() => {
    if (!token) return;
    if (isLoadingRef.current) return;

    const loadData = async () => {
      isLoadingRef.current = true;
      try {
        // Tous les appels en parallèle — au lieu de séquentiels
        const [userRes, tasksRes, rewardsRes, partnerRewardsRes, partnerRes] =
          await Promise.all([
            fetch(`${url}/user/get-user`, {
              headers: { authorization: token },
            }),
            fetch(`${url}/task/get-tasks`, {
              headers: { authorization: token },
            }),
            fetch(`${url}/reward/get-rewards`, {
              headers: { authorization: token },
            }),
            fetch(`${url}/reward/get-rewards-partenaire`, {
              headers: { authorization: token },
            }),
            fetch(`${url}/user/get-partenaire`, {
              headers: { authorization: token },
            }),
          ]);

        const [
          userData,
          tasksData,
          rewardsData,
          partnerRewardsData,
          partnerData,
        ] = await Promise.all([
          userRes.json(),
          tasksRes.json(),
          rewardsRes.json(),
          partnerRewardsRes.json(),
          partnerRes.json(),
        ]);

        if (userData.result) {
          setPrenom(userData.user.name);
          setMail(userData.user.mail);
          setPoints(userData.user.points);
        }
        if (tasksData.result) setTaches(tasksData.tasks);
        if (rewardsData.result) setReward(rewardsData.rewards);
        if (partnerRewardsData.result)
          setRewardPartenaire(partnerRewardsData.rewards);

        if (partnerData.result && partnerData.partenaire) {
          setHavePartenaire(true);
          setPrenomPartenaire(partnerData.partenaire.name);
          setMailPartenaire(partnerData.partenaire.mail);
        } else {
          setHavePartenaire(false);
          setPrenomPartenaire("");
          setMailPartenaire("");
        }
      } catch (err) {
        console.log("loadData error:", err);
      } finally {
        isLoadingRef.current = false;
      }
    };

    loadData();
  }, [token]);

  const UpdateToken = (newToken) => setToken(newToken);

  const AddTask = async (
    name,
    points,
    heureDebut = "10:00",
    heureFin = "11:00",
  ) => {
    try {
      const res = await fetch(`${url}/task/add-task`, {
        method: "POST",
        headers: { "Content-Type": "application/json", authorization: token },
        body: JSON.stringify({ name, points, heureDebut, heureFin }),
      });
      const data = await res.json();
      if (data.result) {
        setTaches((prev) => [...prev, data.task]);
        return { result: true, msg: "" };
      }
      return { result: false, msg: translateError(data.error) };
    } catch {
      return { result: false, msg: "Impossible de contacter le serveur." };
    }
  };

  const UpdateTask = async (id) => {
    try {
      const res = await fetch(`${url}/task/toggle-task-valid`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", authorization: token },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (data.result) {
        setTaches((prev) =>
          prev.map((t) => (t.id === id ? { ...t, valid: data.task.valid } : t)),
        );
        return { result: true, msg: "" };
      }
      return { result: false, msg: translateError(data.error) };
    } catch {
      return { result: false, msg: "Impossible de contacter le serveur." };
    }
  };

  const UpdateTaskById = async (id, name, heureDebut, heureFin) => {
    try {
      const res = await fetch(`${url}/task/update-task`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", authorization: token },
        body: JSON.stringify({ id, name, heureDebut, heureFin }),
      });
      const data = await res.json();
      if (data.result) {
        setTaches((prev) =>
          prev.map((t) =>
            t.id === id
              ? {
                  ...t,
                  name: data.task.name,
                  heureDebut: data.task.heureDebut,
                  heureFin: data.task.heureFin,
                }
              : t,
          ),
        );
        return { result: true, msg: "" };
      }
      return { result: false, msg: translateError(data.error) };
    } catch {
      return { result: false, msg: "Impossible de contacter le serveur." };
    }
  };

  const DeleteTaskById = async (id) => {
    try {
      const res = await fetch(`${url}/task/delete-task`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json", authorization: token },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (data.result) {
        setTaches((prev) => prev.filter((t) => t.id !== id));
        return { result: true, msg: "" };
      }
      return { result: false, msg: translateError(data.error) };
    } catch {
      return { result: false, msg: "Impossible de contacter le serveur." };
    }
  };

  const AddPoints = async (point) => {
    const temp = points;
    setPoints((prev) => prev + point);
    try {
      const res = await fetch(`${url}/user/update-points`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", authorization: token },
        body: JSON.stringify({ points: point }),
      });
      const data = await res.json();
      if (data.result) return { result: true, msg: "" };
      setPoints(temp);
      return { result: false, msg: translateError(data.error) };
    } catch {
      setPoints(temp);
      return { result: false, msg: "Impossible de contacter le serveur." };
    }
  };

  const UpdateName = async (new_name) => {
    try {
      const res = await fetch(`${url}/user/update-name`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", authorization: token },
        body: JSON.stringify({ new_name }),
      });
      const data = await res.json();
      if (data.result) {
        setPrenom(new_name);
        return { result: true, msg: "" };
      }
      return { result: false, msg: translateError(data.error) };
    } catch {
      return { result: false, msg: "Impossible de contacter le serveur." };
    }
  };

  const UpdateMail = async (new_mail) => {
    try {
      const res = await fetch(`${url}/user/update-mail`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", authorization: token },
        body: JSON.stringify({ new_mail }),
      });
      const data = await res.json();
      if (data.result) {
        setMail(new_mail);
        return { result: true, msg: "" };
      }
      return { result: false, msg: translateError(data.error) };
    } catch {
      return { result: false, msg: "Impossible de contacter le serveur." };
    }
  };

  const UpdatePassword = async (old_password, new_password) => {
    try {
      const res = await fetch(`${url}/user/update-password`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", authorization: token },
        body: JSON.stringify({ old_password, new_password }),
      });
      const data = await res.json();
      if (data.result) return { result: true, msg: "" };
      return { result: false, msg: translateError(data.error) };
    } catch {
      return { result: false, msg: "Impossible de contacter le serveur." };
    }
  };

  const GetPartner = async () => {
    try {
      const res = await fetch(`${url}/user/get-partenaire`, {
        headers: { authorization: token },
      });
      const data = await res.json();
      if (!data.result) {
        setHavePartenaire(false);
        setPrenomPartenaire("");
        setMailPartenaire("");
        setRewardPartenaire([]);
        return { result: false, msg: translateError(data.error) };
      }
      if (!data.partenaire) {
        setHavePartenaire(false);
        setPrenomPartenaire("");
        setMailPartenaire("");
        return { result: true, msg: "" };
      }
      setHavePartenaire(true);
      setPrenomPartenaire(data.partenaire.name);
      setMailPartenaire(data.partenaire.mail);
      return { result: true, msg: "" };
    } catch {
      return { result: false, msg: "Impossible de contacter le serveur." };
    }
  };

  const ChangePartner = async (mail) => {
    try {
      const res = await fetch(`${url}/user/change-partenaire`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", authorization: token },
        body: JSON.stringify({ mail }),
      });
      const data = await res.json();
      if (!data.result)
        return { result: false, msg: translateError(data.error) };

      // Refresh partenaire + rewards en parallèle
      const [partnerRes, rewardsRes] = await Promise.all([
        fetch(`${url}/user/get-partenaire`, {
          headers: { authorization: token },
        }),
        fetch(`${url}/reward/get-rewards-partenaire`, {
          headers: { authorization: token },
        }),
      ]);
      const [partnerData, rewardsData] = await Promise.all([
        partnerRes.json(),
        rewardsRes.json(),
      ]);

      if (partnerData.result && partnerData.partenaire) {
        setPrenomPartenaire(partnerData.partenaire.name);
        setMailPartenaire(partnerData.partenaire.mail);
        setHavePartenaire(true);
      }
      if (rewardsData.result) setRewardPartenaire(rewardsData.rewards);

      return { result: true, msg: "" };
    } catch {
      return { result: false, msg: "Impossible de contacter le serveur." };
    }
  };

  const AddReward = async (name, emoji = "🎁", points) => {
    try {
      const res = await fetch(`${url}/reward/add-reward`, {
        method: "POST",
        headers: { "Content-Type": "application/json", authorization: token },
        body: JSON.stringify({ name, emoji, points }),
      });
      const data = await res.json();
      if (data.result) {
        setReward((prev) => [...prev, data.reward]);
        return { result: true, msg: "" };
      }
      return { result: false, msg: translateError(data.error) };
    } catch {
      return { result: false, msg: "Impossible de contacter le serveur." };
    }
  };

  const EditReward = async (id, name, emoji, points) => {
    try {
      const res = await fetch(`${url}/reward/edit-reward`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", authorization: token },
        body: JSON.stringify({ id, name, emoji, points }),
      });
      const data = await res.json();
      if (data.result) {
        setReward((prev) => prev.map((r) => (r.id === id ? data.reward : r)));
        return { result: true, msg: "" };
      }
      return { result: false, msg: translateError(data.error) };
    } catch {
      return { result: false, msg: "Impossible de contacter le serveur." };
    }
  };

  const DeleteReward = async (id) => {
    try {
      const res = await fetch(`${url}/reward/delete-reward`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json", authorization: token },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (data.result) {
        setReward((prev) => prev.filter((r) => r.id !== id));
        return { result: true, msg: "" };
      }
      return { result: false, msg: translateError(data.error) };
    } catch {
      return { result: false, msg: "Impossible de contacter le serveur." };
    }
  };

  return (
    <TaskContext.Provider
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
        UpdateToken,
        AddTask,
        UpdateTask,
        UpdateTaskById,
        DeleteTaskById,
        AddPoints,
        UpdateName,
        UpdateMail,
        UpdatePassword,
        ChangePartner,
        AddReward,
        EditReward,
        DeleteReward,
        GetPartner,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
}

export const useTasks = () => useContext(TaskContext);
