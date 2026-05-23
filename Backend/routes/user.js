const express = require("express");
const router = express.Router();

const bcrypt = require("bcrypt");
const uid2 = require("uid2");

const User = require("../models/User");

router.post("/signup", async (req, res) => {
    try {
        const { name, mail, password } = req.body;

        if (!name || !mail || !password) {
            return res.json({ result: false, error: "Missing fields" });
        }

        // check si user existe déjà
        const existingUser = await User.findOne({ mail });

        if (existingUser) {
            return res.json({ result: false, error: "User already exists" });
        }

        const hash = bcrypt.hashSync(password, 10);
        const token = uid2(32);

        const newUser = new User({
            name, 
            mail,
            password: hash,
            token,
            points: 0,
        });

        await newUser.save();

        res.json({
            result: true,
            token: newUser.token,
        });

    } catch (err) {
        res.json({ result: false, error: err.message });
    }
});

router.post("/signin", async (req, res) => {
    try {
        const { mail, password } = req.body;

        if (!mail || !password) {
            return res.json({ result: false, error: "Missing fields" });
        }

        const user = await User.findOne({ mail });

        if (!user) {
            return res.json({ result: false, error: "User not found" });
        }

        const isPasswordValid = bcrypt.compareSync(password, user.password);

        if (!isPasswordValid) {
            return res.json({ result: false, error: "Wrong password" });
        }

        const newToken = uid2(32);

        user.token = newToken;
        await user.save();

        res.json({
            result: true,
            token: newToken,
        });

    } catch (err) {
        res.json({ result: false, error: err.message });
    }
});

router.put("/update-name", async (req, res) => {
    try {
        const token = req.headers.authorization;
        const { new_name } = req.body;

        if (!token || !new_name) {
            return res.json({
                result: false,
                error: "Missing token or new_name"
            });
        }

        const user = await User.findOne({ token });

        if (!user) {
            return res.json({
                result: false,
                error: "Invalid token"
            });
        }

        user.name = new_name;
        await user.save();

        res.json({
            result: true,
            message: "Name updated successfully",
            user: {
                name: user.name,
            }
        });

    } catch (err) {
        res.json({
            result: false,
            error: err.message
        });
    }
});

router.put("/update-mail", async (req, res) => {
    try {
        const token = req.headers.authorization;
        const { new_mail } = req.body;

        if (!token || !new_mail) {
            return res.json({
                result: false,
                error: "Missing token or new_mail"
            });
        }

        const user = await User.findOne({ token });

        if (!user) {
            return res.json({
                result: false,
                error: "Invalid token"
            });
        }

        const mailExists = await User.findOne({ mail: new_mail });

        if (mailExists) {
            return res.json({
                result: false,
                error: "Email already in use"
            });
        }

        user.mail = new_mail;
        await user.save();

        res.json({
            result: true,
            message: "Mail updated successfully",
            user: {
                mail: user.mail,
            }
        });

    } catch (err) {
        res.json({
            result: false,
            error: err.message
        });
    }
});

router.put("/update-password", async (req, res) => {
    try {
        const token = req.headers.authorization;
        const { old_password, new_password } = req.body;

        if (!token || !old_password || !new_password) {
            return res.json({
                result: false,
                error: "Missing token or passwords"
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

        // check old password
        const isPasswordValid = bcrypt.compareSync(old_password, user.password);

        if (!isPasswordValid) {
            return res.json({
                result: false,
                error: "Wrong old password"
            });
        }

        // hash new password
        const newHash = bcrypt.hashSync(new_password, 10);

        user.password = newHash;
        await user.save();

        res.json({
            result: true,
            message: "Password updated successfully"
        });

    } catch (err) {
        res.json({
            result: false,
            error: err.message
        });
    }
});

router.put("/change-partenaire", async (req, res) => {
    try {
        const token = req.headers.authorization;
        const { mail } = req.body;

        if (!token || !mail) {
            return res.json({
                result: false,
                error: "Missing token or mail"
            });
        }

        // user connecté
        const user = await User.findOne({ token });

        if (!user) {
            return res.json({
                result: false,
                error: "Invalid token"
            });
        }

        // trouver le partenaire par mail
        const partner = await User.findOne({ mail });

        if (!partner) {
            return res.json({
                result: false,
                error: "Partner not found"
            });
        }

        // empêcher de se mettre soi-même en partenaire
        if (partner._id.toString() === user._id.toString()) {
            return res.json({
                result: false,
                error: "You cannot set yourself as partner"
            });
        }

        // update partenaire
        user.partenaire = partner._id;
        await user.save();

        res.json({
            result: true,
            message: "Partner updated successfully",
            partenaire: {
                id: partner._id,
                mail: partner.mail
            }
        });

    } catch (err) {
        res.json({
            result: false,
            error: err.message
        });
    }
});

router.get("/get-user", async (req, res) => {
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

        // ne pas renvoyer password ni token ni id
        res.json({
            result: true,
            user: {
                name: user.name,
                mail: user.mail,
                points: user.points,
            }
        });

    } catch (err) {
        res.json({
            result: false,
            error: err.message
        });
    }
});

router.get("/get-partenaire", async (req, res) => {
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
                partenaire: null
            });
        }

        // find partner
        const partner = await User.findById(user.partenaire);

        if (!partner) {
            return res.json({
                result: false,
                error: "Partner not found"
            });
        }

        // ne pas renvoyer password ni token ni id
        res.json({
            result: true,
            partenaire: {
                name: partner.name,
                mail: partner.mail,
                points: partner.points
            }
        });

    } catch (err) {
        res.json({
            result: false,
            error: err.message
        });
    }
});

router.put("/update-points", async (req, res) => {
    try {
        const token = req.headers.authorization;
        const { points } = req.body;

        if (!token || points === undefined) {
            return res.json({
                result: false,
                error: "Missing token or points"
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

        // update points (relative)
        user.points += Number(points);

        // sécurité optionnelle
        if (user.points < 0) user.points = 0;

        await user.save();

        res.json({
            result: true,
            message: "Points updated successfully",
            points: user.points
        });

    } catch (err) {
        res.json({
            result: false,
            error: err.message
        });
    }
})

module.exports = router;