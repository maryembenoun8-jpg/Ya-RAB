const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const jwt = require("jsonwebtoken");

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email et mot de passe requis" });
  }

  try {
    const result = await pool.query(
      "SELECT * FROM Utilisateur WHERE email = $1",
      [email.trim().toLowerCase()],
    );
    if (!result.rows.length) {
      return res.status(400).json({ error: "Email introuvable" });
    }

    const user = result.rows[0];

    // Comparaison du mot de passe en texte clair (non sécurisé)
    if (password !== user.motdepasse) {
      return res.status(400).json({ error: "Mot de passe incorrect" });
    }

    const token = jwt.sign(
      { idUser: user.iduser, role: user.role, region: user.region },
      process.env.JWT_SECRET,
      { expiresIn: "24h" },
    );

    // ⚠️ On renvoie "region" pour le filtrage côté frontend
    res.json({
      token,
      role: user.role,
      nom: user.nom,
      idUser: user.iduser,
      region: user.region || null, // ← important
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
