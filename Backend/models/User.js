const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
    },

    mail: {
        type: String,
        required: true,
        unique: true,
    },

    password: {
        type: String,
        required: true,
    },

    token: String,

    partenaire: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null,
    },

    points: {
        type: Number,
        default: 0,
    },
});

module.exports = mongoose.model("User", userSchema);