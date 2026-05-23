import { createContext, useContext, useState, useEffect } from 'react';

const TaskContext = createContext();
const url = process.env.EXPO_PUBLIC_URL_BACKEND;

export function TaskProvider({ children }) {
  const [taches, setTaches] = useState([]);
  const [points, setPoints] = useState(0);
  const [prenom, setPrenom] = useState("");
  const [mail, setMail] = useState("");
  const [reward, setReward] = useState([]);
  const [token, setToken] = useState("");

  const [prenomPartenaire, setPrenomPartenaire] = useState("");
  const [mailPartenaire, setMailPartenaire] = useState("");
  const [rewardPartenaire, setRewardPartenaire] = useState([]);

  // LOAD USER DATA
  useEffect(() => {
    if (!token) return;

    const loadData = async () => {
      try {
        const userRes = await fetch(`${url}/get-user`, {
          headers: { authorization: token }
        });
        const userData = await userRes.json();

        if (userData.result) {
          setPrenom(userData.user.name);
          setMail(userData.user.mail);
          setPoints(userData.user.points);
        }

        const tasksRes = await fetch(`${url}/get-tasks`, {
          headers: { authorization: token }
        });
        const tasksData = await tasksRes.json();
        if (tasksData.result) setTaches(tasksData.tasks);

        const rewardsRes = await fetch(`${url}/get-rewards`, {
          headers: { authorization: token }
        });
        const rewardsData = await rewardsRes.json();
        if (rewardsData.result) setReward(rewardsData.rewards);

        const partnerRewards = await fetch(`${url}/get-rewards-partenaire`, {
          headers: { authorization: token }
        });
        const partnerRewardsData = await partnerRewards.json();

        if (partnerRewardsData.result) setRewardPartenaire(partnerRewardsData.rewards);

      } catch (err) {
        console.log(err);
      }
    };

    loadData();
  }, [token]);

  const UpdateToken = (token) => {
    setToken(token);
  };

  const AddTask = async (name, points, heureDebut, heureFin) => {
    const res = await fetch(`${url}/add-task`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        authorization: token
      },
      body: JSON.stringify({ name, points, heureDebut, heureFin })
    });

    const data = await res.json();
    if (data.result) setTaches([...taches, data.task]);
  };

  // change la valeur de true ou false la tache
  const UpdateTask = async (id) => {
    const res = await fetch(`${url}/toggle-task-valid`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        authorization: token
      },
      body: JSON.stringify({ id: id })
    });

    const data = await res.json();

    if (data.result) {
      setTaches(taches.map(t => t.id === id ? { ...t, valid: data.task.valid } : t));
    }
  };

  const DeleteTaskById = async (id) => {
    const res = await fetch(`${url}/delete-task`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        authorization: token
      },
      body: JSON.stringify({ id })
    });

    const data = await res.json();

    if (data.result) {
      setTaches(taches.filter(t => t.id !== id));
    }
  };

  const AddPoints = async (point) => {
    const res = await fetch(`${url}/update-points`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        authorization: token
      },
      body: JSON.stringify({ points: point })
    });

    const data = await res.json();
    if (data.result) setPoints(data.points);
  };

  const UpdateName = async (new_name) => {
    const res = await fetch(`${url}/update-name`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        authorization: token
      },
      body: JSON.stringify({ new_name })
    });

    const data = await res.json();
    if (data.result) setPrenom(new_name);
  };

  const UpdateMail = async (new_mail) => {
    const res = await fetch(`${url}/update-mail`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        authorization: token
      },
      body: JSON.stringify({ new_mail })
    });

    const data = await res.json();
    if (data.result) setMail(new_mail);
  };

  const UpdatePassword = async (old_password, new_password) => {
    await fetch(`${url}/update-password`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        authorization: token
      },
      body: JSON.stringify({ old_password, new_password })
    });
  };

  // Change le partenaire et met à jour donc son prénom, son mail, ses reward
  const ChangePartner = async (mail) => {
    const res = await fetch(`${url}/change-partenaire`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        authorization: token
      },
      body: JSON.stringify({ mail })
    });

    const data = await res.json();

    if (!data.result) return;

    // refresh partenaire complet après update
    const partnerUserRes = await fetch(`${url}/get-partenaire`, {
      headers: { authorization: token }
    });

    const partnerUserData = await partnerUserRes.json();

    if (partnerUserData.result) {
      setPrenomPartenaire(partnerUserData.user.name);
      setMailPartenaire(partnerUserData.user.mail);
    }

    const partnerRewardsRes = await fetch(`${url}/get-rewards-partenaire`, {
      headers: { authorization: token }
    });

    const partnerRewardsData = await partnerRewardsRes.json();

    if (partnerRewardsData.result) {
      setRewardPartenaire(partnerRewardsData.rewards);
    }
  };

  const AddReward = async (name, emoji = "🎁", points) => {
    const res = await fetch(`${url}/add-reward`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        authorization: token
      },
      body: JSON.stringify({ name, emoji, points })
    });

    const data = await res.json();
    if (data.result) setReward([...reward, data.reward]);
  };

  const EditReward = async (id, name, emoji, points) => {
    const res = await fetch(`${url}/edit-reward`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        authorization: token
      },
      body: JSON.stringify({ id, name, emoji, points })
    });

    const data = await res.json();

    if (data.result) {
      setReward(reward.map(r => r.id === id ? data.reward : r));
    }
  };

  const DeleteReward = async (id) => {
    const res = await fetch(`${url}/delete-reward`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        authorization: token
      },
      body: JSON.stringify({ id })
    });

    const data = await res.json();

    if (data.result) {
      setReward(reward.filter(r => r.id !== id));
    }
  };

  return (
    <TaskContext.Provider value={{
      taches,
      points,
      prenom,
      mail,
      reward,
      token,

      prenomPartenaire,
      mailPartenaire,
      rewardPartenaire,

      UpdateToken,
      AddTask,
      UpdateTask,
      DeleteTaskById,
      AddPoints,
      UpdateName,
      UpdateMail,
      UpdatePassword,
      ChangePartner,
      AddReward,
      EditReward,
      DeleteReward
    }}>
      {children}
    </TaskContext.Provider>
  );
}

export const useTasks = () => useContext(TaskContext);