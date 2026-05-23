const express = require("express");
const router = express.Router();

const Reward = require("../models/Reward");
const User = require("../models/User");

router.post("/add-reward", async (req, res) => {
    try {
        const token = req.headers.authorization;
        const { name, emoji, points } = req.body;

        if (!token || !name || !points) {
            return res.json({
                result: false,
                error: "Missing token, name or points"
            });
        }

        // find user via token
        const user = await User.findOne({ token });

        if (!user) {
            return res.json({
                result: false,
                error: "Invalid token"
            });
        }

        // create reward
        const reward = new Reward({
            user: user._id,
            name,
            emoji: emoji || "🎁",
            points,
        });

        await reward.save();

        res.json({
            result: true,
            message: "Reward created successfully",
            reward: {
                name: reward.name,
                emoji: reward.emoji,
                points: reward.points
            }
        });

    } catch (err) {
        res.json({
            result: false,
            error: err.message
        });
    }
});

router.put("/edit-reward", async (req, res) => {
    try {
        const token = req.headers.authorization;
        const { id, name, emoji, points } = req.body;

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

        // find reward
        const reward = await Reward.findOne({ _id: id, user: user._id });

        if (!reward) {
            return res.json({
                result: false,
                error: "Reward not found"
            });
        }

        // overwrite fields (si fournis)
        if (name !== undefined) reward.name = name;
        if (emoji !== undefined) reward.emoji = emoji;
        if (points !== undefined) reward.points = points;

        await reward.save();

        res.json({
            result: true,
            message: "Reward updated successfully",
            reward: {
                id: reward._id,
                name: reward.name,
                emoji: reward.emoji,
                points: reward.points
            }
        });

    } catch (err) {
        res.json({
            result: false,
            error: err.message
        });
    }
});

router.get("/get-rewards", async (req, res) => {
    try {
        const token = req.headers.authorization;

        if (!token) {
            return res.json({
                result: false,
                error: "Missing token"
            });
        }

        // find user via token
        const user = await User.findOne({ token });

        if (!user) {
            return res.json({
                result: false,
                error: "Invalid token"
            });
        }

        // get all rewards of this user
        const rewards = await Reward.find({ user: user._id });

        res.json({
            result: true,
            rewards: rewards.map(r => ({
                id: r._id,
                name: r.name,
                emoji: r.emoji,
                points: r.points
            }))
        });

    } catch (err) {
        res.json({
            result: false,
            error: err.message
        });
    }
});

router.get("/get-rewards-partenaire", async (req, res) => {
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
                rewards: []
            });
        }

        // get rewards of partner
        const rewards = await Reward.find({ user: user.partenaire });

        res.json({
            result: true,
            rewards: rewards.map(r => ({
                id: r._id,
                name: r.name,
                emoji: r.emoji,
                points: r.points
            }))
        });

    } catch (err) {
        res.json({
            result: false,
            error: err.message
        });
    }
});

router.delete("/delete-reward", async (req, res) => {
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

        // check reward ownership
        const reward = await Reward.findOne({
            _id: id,
            user: user._id
        });

        if (!reward) {
            return res.json({
                result: false,
                error: "Reward not found"
            });
        }

        // delete reward
        await Reward.deleteOne({ _id: id });

        res.json({
            result: true,
            message: "Reward deleted successfully"
        });

    } catch (err) {
        res.json({
            result: false,
            error: err.message
        });
    }
});

module.exports = router;