const express = require("express");
const router = express.Router();

const Task = require("../models/Task");
const User = require("../models/User");

const buildDateFromTime = (time) => {
    const [hours, minutes] = time.split(":");

    const date = new Date();

    date.setUTCHours(Number(hours));
    date.setUTCMinutes(Number(minutes));
    date.setUTCSeconds(0);
    date.setUTCMilliseconds(0);

    return date;
};

router.post("/add-task", async (req, res) => {
    try {
        const token = req.headers.authorization;
        const { name, points, heureDebut, heureFin } = req.body;

        if (!token || !name || !points || !heureDebut || !heureFin) {
            return res.json({
                result: false,
                error: "Missing fields"
            });
        }

        const user = await User.findOne({ token });

        if (!user) {
            return res.json({
                result: false,
                error: "Invalid token"
            });
        }

        // conversion heure -> date complète
        const debut = buildDateFromTime(heureDebut);
        const fin = buildDateFromTime(heureFin);

        // logique
        if (debut >= fin) {
            return res.json({
                result: false,
                error: "Invalid time range"
            });
        }

        if (points <= 0) {
            return res.json({
                result: false,
                error: "Points must be > 0"
            });
        }

        const task = new Task({
            user: user._id,
            name,
            points,
            heureDebut: debut,
            heureFin: fin
        });

        await task.save();

        res.json({
            result: true,
            task: {
                id: task._id,
                name: task.name,
                valid: false,
                points: task.points,
                heureDebut: task.heureDebut,
                heureFin: task.heureFin
            }
        });

    } catch (err) {
        res.json({
            result: false,
            error: err.message
        });
    }
});

router.get("/get-tasks", async (req, res) => {
    try {
        const token = req.headers.authorization;

        if (!token) {
            return res.json({
                result: false,
                error: "Missing token"
            });
        }

        // find user
        const user = await User.findOne({ token });

        if (!user) {
            return res.json({
                result: false,
                error: "Invalid token"
            });
        }

        // get tasks of user
        const tasks = await Task.find({ user: user._id }) // pour trier si jamais : .sort({ heureDebut: 1 });

        res.json({
            result: true,
            tasks: tasks.map(task => ({
                id: task._id,
                name: task.name,
                valid: task.valid,
                points: task.points,
                heureDebut: task.heureDebut,
                heureFin: task.heureFin
            }))
        });

    } catch (err) {
        res.json({
            result: false,
            error: err.message
        });
    }
});

router.get("/get-tasks-partenaire", async (req, res) => {
    try {
        const token = req.headers.authorization;

        if (!token) {
            return res.json({
                result: false,
                error: "Missing token"
            });
        }

        // find user
        const user = await User.findOne({ token });

        if (!user) {
            return res.json({
                result: false,
                error: "Invalid token"
            });
        }

        // pas de partenaire
        if (!user.partenaire) {
            return res.json({
                result: true,
                tasks: []
            });
        }

        // get tasks of partner
        const tasks = await Task.find({ user: user.partenaire });

        res.json({
            result: true,
            tasks: tasks.map(task => ({
                id: task._id,
                name: task.name,
                valid: task.valid,
                points: task.points,
                heureDebut: task.heureDebut,
                heureFin: task.heureFin
            }))
        });

    } catch (err) {
        res.json({
            result: false,
            error: err.message
        });
    }
});

router.put("/toggle-task-valid", async (req, res) => {
    try {
        const token = req.headers.authorization;
        const { id } = req.body;

        if (!token || !id) {
            return res.json({
                result: false,
                error: "Missing token or id"
            });
        }

        // find user
        const user = await User.findOne({ token });

        if (!user) {
            return res.json({
                result: false,
                error: "Invalid token"
            });
        }

        // find task
        const task = await Task.findOne({
            _id: id,
            user: user._id
        });

        if (!task) {
            return res.json({
                result: false,
                error: "Task not found"
            });
        }

        // toggle valid
        task.valid = !task.valid;

        await task.save();

        res.json({
            result: true,
            message: "Task validity updated",
            task: {
                id: task._id,
                name: task.name,
                valid: task.valid,
                points: task.points
            }
        });

    } catch (err) {
        res.json({
            result: false,
            error: err.message
        });
    }
});

router.delete("/delete-task", async (req, res) => {
    try {
        const token = req.headers.authorization;
        const { id } = req.body;

        if (!token || !id) {
            return res.json({
                result: false,
                error: "Missing token or id"
            });
        }

        // find user
        const user = await User.findOne({ token });

        if (!user) {
            return res.json({
                result: false,
                error: "Invalid token"
            });
        }

        // find task + check ownership
        const task = await Task.findOne({
            _id: id,
            user: user._id
        });

        if (!task) {
            return res.json({
                result: false,
                error: "Task not found"
            });
        }

        // delete
        await Task.deleteOne({ _id: id });

        res.json({
            result: true,
            message: "Task deleted successfully"
        });

    } catch (err) {
        res.json({
            result: false,
            error: err.message
        });
    }
});

module.exports = router;