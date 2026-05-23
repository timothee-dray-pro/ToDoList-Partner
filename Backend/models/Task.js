const mongoose = require("mongoose");

const taskSchema = mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },

    name: {
        type: String,
        required: true,
    },

    valid: {
        type: Boolean,
        default: false,
    },

    points: {
        type: Number,
        required: true,
    },

    heureDebut: {
        type: Date,
        required: true,
    },

    heureFin: {
        type: Date,
        required: true,
    },
});

module.exports = mongoose.model("Task", taskSchema);