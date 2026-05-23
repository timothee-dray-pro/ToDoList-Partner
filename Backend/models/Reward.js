const mongoose = require("mongoose");

const rewardSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },

    name: {
        type: String,
        required: true,
    },

    emoji: {
        type: String,
        default: "🎁",
    },

    points: {
        type: Number,
        required: true,
    },
});

module.exports = mongoose.model("Reward", rewardSchema);