const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const auth = require("../middleware/auth");
const requireRole = require("../middleware/requireRole");

// ── GET /api/sites — Tous les sites (filtrage fait côté frontend selon rôle) ──
router.get("/", auth, async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM SiteTechnique ORDER BY nom");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/sites/:id ──────────────────────────────────────────────────────
router.get("/:id", auth, async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM SiteTechnique WHERE idSite=$1",
      [req.params.id],
    );
    if (!result.rows.length)
      return res.status(404).json({ error: "Introuvable" });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── POST /api/sites — Admin + Responsable Régional ──────────────────────────
router.post(
  "/",
  auth,
  requireRole("ADMIN", "RESPONSABLE_REGIONAL"),
  async (req, res) => {
    const { nom, latitude, longitude, superficieTotale, region } = req.body;
    if (!nom || !region)
      return res.status(400).json({ error: "Nom et région obligatoires" });

    // Responsable ne peut créer que dans sa région
    if (req.user.role === "RESPONSABLE_REGIONAL" && req.user.region !== region)
      return res
        .status(403)
        .json({
          error: "Vous ne pouvez créer des sites que dans votre région",
        });

    try {
      const result = await pool.query(
        `INSERT INTO SiteTechnique (nom,latitude,longitude,superficieTotale,region)
         VALUES ($1,$2,$3,$4,$5) RETURNING *`,
        [
          nom,
          latitude || null,
          longitude || null,
          superficieTotale || null,
          region,
        ],
      );
      res.status(201).json(result.rows[0]);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
);

// ── PUT /api/sites/:id — Tous (état) + Admin/Responsable (occupation + infos) ──
router.put("/:id", auth, async (req, res) => {
  const {
    etatSante,
    superficieOccupee,
    nom,
    region,
    latitude,
    longitude,
    superficieTotale,
  } = req.body;

  try {
    // Vérif : responsable ne peut modifier que ses sites
    if (req.user.role === "RESPONSABLE_REGIONAL") {
      const check = await pool.query(
        "SELECT region FROM SiteTechnique WHERE idSite=$1",
        [req.params.id],
      );
      if (!check.rows.length)
        return res.status(404).json({ error: "Introuvable" });
      if (check.rows[0].region !== req.user.region)
        return res.status(403).json({ error: "Site hors de votre région" });
    }

    // Calcul du taux si superficie occupée fournie
    let taux = null;
    if (superficieOccupee != null) {
      const site = await pool.query(
        "SELECT superficieTotale FROM SiteTechnique WHERE idSite=$1",
        [req.params.id],
      );
      const total = site.rows[0]?.superficietotale || 1;
      taux = (superficieOccupee / total) * 100;
    }

    await pool.query(
      `UPDATE SiteTechnique
       SET etatSante          = COALESCE($1, etatSante),
           superficieOccupee  = COALESCE($2, superficieOccupee),
           tauxOccupation     = COALESCE($3, tauxOccupation),
           nom                = COALESCE($4, nom),
           region             = COALESCE($5, region),
           latitude           = COALESCE($6, latitude),
           longitude          = COALESCE($7, longitude),
           superficieTotale   = COALESCE($8, superficieTotale)
       WHERE idSite=$9`,
      [
        etatSante || null,
        superficieOccupee || null,
        taux,
        nom || null,
        region || null,
        latitude || null,
        longitude || null,
        superficieTotale || null,
        req.params.id,
      ],
    );

    // Alerte automatique saturation
    if (taux && taux > 90) {
      await pool.query(
        `INSERT INTO Alerte (type,niveauCriticite,description,idSite)
         VALUES ('SATURATION','CRITIQUE',$1,$2)`,
        [
          `Taux ${taux.toFixed(1)}% dépasse le seuil critique de 90%`,
          req.params.id,
        ],
      );
    }

    res.json({ message: "Site mis à jour" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── DELETE /api/sites/:id — Admin uniquement ────────────────────────────────
router.delete("/:id", auth, requireRole("ADMIN"), async (req, res) => {
  try {
    await pool.query("DELETE FROM SiteTechnique WHERE idSite=$1", [
      req.params.id,
    ]);
    res.json({ message: "Site supprimé" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
