const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const auth = require("../middleware/auth");

// ✅ CORRIGÉ : retourne TOUTES les alertes avec la région du site
router.get("/", auth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT a.*, s.nom as nomsite, s.region as region
       FROM Alerte a
       LEFT JOIN SiteTechnique s ON a.idSite = s.idSite
       ORDER BY a.dateCreation DESC`,
    );
    res.json(result.rows);
  } catch (err) {
    console.error("Erreur GET alertes:", err.message);
    res.status(500).json({ error: err.message });
  }
});

router.post("/", auth, async (req, res) => {
  const { type, niveauCriticite, description, idSite } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO Alerte (type, niveauCriticite, description, idSite)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [type, niveauCriticite, description, idSite],
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("Erreur POST alerte:", err.message);
    res.status(500).json({ error: err.message });
  }
});

router.put("/:id", auth, async (req, res) => {
  try {
    const { statut, commentaire } = req.body;
    if (statut) {
      await pool.query("UPDATE Alerte SET statut = $1 WHERE idAlerte = $2", [
        statut,
        req.params.id,
      ]);
    }
    if (commentaire) {
      await pool.query(
        "UPDATE Alerte SET commentaire = $1 WHERE idAlerte = $2",
        [commentaire, req.params.id],
      );
    }
    res.json({ message: "Alerte mise à jour" });
  } catch (err) {
    console.error("Erreur PUT alerte:", err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
