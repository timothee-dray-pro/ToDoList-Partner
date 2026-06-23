import { createContext, useContext, useState, useEffect } from "react";

const TaskContext = createContext();
const url = process.env.EXPO_PUBLIC_URL_BACKEND;

// Traduction des erreurs API en français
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
    "Invalid token": "ESession expirée, reconnecte-toi.",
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
    "Partner not found": "Partenaire introuvable.",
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

  // LOAD USER DATA
  useEffect(() => {
    if (!token) return;

    const loadData = async () => {
      try {
        const userRes = await fetch(`${url}/user/get-user`, {
          headers: { authorization: token },
        });
        const userData = await userRes.json();
        if (userData.result) {
          setPrenom(userData.user.name);
          setMail(userData.user.mail);
          setPoints(userData.user.points);
        }

        const tasksRes = await fetch(`${url}/task/get-tasks`, {
          headers: { authorization: token },
        });
        const tasksData = await tasksRes.json();
        if (tasksData.result) setTaches(tasksData.tasks);

        const rewardsRes = await fetch(`${url}/reward/get-rewards`, {
          headers: { authorization: token },
        });
        const rewardsData = await rewardsRes.json();
        if (rewardsData.result) setReward(rewardsData.rewards);

        const partnerRewardsRes = await fetch(
          `${url}/reward/get-rewards-partenaire`,
          {
            headers: { authorization: token },
          },
        );
        const partnerRewardsData = await partnerRewardsRes.json();
        if (partnerRewardsData.result)
          setRewardPartenaire(partnerRewardsData.rewards);

        await GetPartner();
      } catch (err) {
        console.log("loadData error:", err);
      }
    };

    loadData();
  }, [token]);

  const UpdateToken = (token) => {
    setToken(token);
  };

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
      console.log(data);
      if (data.result) {
        setTaches([...taches, data.task]);
        return { result: true, msg: "" };
      } else {
        return { result: false, msg: translateError(data.error) };
      }
    } catch (err) {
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
        setTaches(
          taches.map((t) =>
            t.id === id ? { ...t, valid: data.task.valid } : t,
          ),
        );
        return { result: true, msg: "" };
      } else {
        return { result: false, msg: translateError(data.error) };
      }
    } catch (err) {
      return { result: false, msg: "Impossible de contacter le serveur." };
    }
  };

  // Modifie le titre et les heures d'une tâche (pas le score)
  const UpdateTaskById = async (id, name, heureDebut, heureFin) => {
    try {
      const res = await fetch(`${url}/task/update-task`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", authorization: token },
        body: JSON.stringify({ id, name, heureDebut, heureFin }),
      });
      const data = await res.json();

      if (data.result) {
        setTaches(
          taches.map((t) =>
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
      } else {
        return { result: false, msg: translateError(data.error) };
      }
    } catch (err) {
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
        setTaches(taches.filter((t) => t.id !== id));
        return { result: true, msg: "" };
      } else {
        return { result: false, msg: translateError(data.error) };
      }
    } catch (err) {
      return { result: false, msg: "Impossible de contacter le serveur." };
    }
  };

  const AddPoints = async (point) => {
    const temp = points;
    setPoints(point + points);
    try {
      const res = await fetch(`${url}/user/update-points`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", authorization: token },
        body: JSON.stringify({ points: point }),
      });
      const data = await res.json();

      if (data.result) {
        return { result: true, msg: "" };
      } else {
        setPoints(temp);
        return { result: false, msg: translateError(data.error) };
      }
    } catch (err) {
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
      } else {
        return { result: false, msg: translateError(data.error) };
      }
    } catch (err) {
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
      } else {
        return { result: false, msg: translateError(data.error) };
      }
    } catch (err) {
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

      if (data.result) {
        return { result: true, msg: "" };
      } else {
        return { result: false, msg: translateError(data.error) };
      }
    } catch (err) {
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
    } catch (err) {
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

      if (!data.result) {
        return { result: false, msg: translateError(data.error) };
      }

      // Refresh partenaire
      const partnerRes = await fetch(`${url}/user/get-partenaire`, {
        headers: { authorization: token },
      });
      const partnerData = await partnerRes.json();

      if (partnerData.result && partnerData.partenaire) {
        setPrenomPartenaire(partnerData.partenaire.name);
        setMailPartenaire(partnerData.partenaire.mail);
        setHavePartenaire(true);
      }

      // Refresh rewards partenaire
      const rewardsRes = await fetch(`${url}/reward/get-rewards-partenaire`, {
        headers: { authorization: token },
      });
      const rewardsData = await rewardsRes.json();

      if (rewardsData.result) {
        setRewardPartenaire(rewardsData.rewards);
      }

      return { result: true, msg: "" };
    } catch (err) {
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
        setReward([...reward, data.reward]);
        return { result: true, msg: "" };
      } else {
        return { result: false, msg: translateError(data.error) };
      }
    } catch (err) {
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
        setReward(reward.map((r) => (r.id === id ? data.reward : r)));
        return { result: true, msg: "" };
      } else {
        return { result: false, msg: translateError(data.error) };
      }
    } catch (err) {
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
        setReward(reward.filter((r) => r.id !== id));
        return { result: true, msg: "" };
      } else {
        return { result: false, msg: translateError(data.error) };
      }
    } catch (err) {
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
