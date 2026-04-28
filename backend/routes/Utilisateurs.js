const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const bcrypt = require("bcryptjs");
const auth = require("../middleware/auth");
const requireRole = require("../middleware/requireRole");

// ── GET /api/utilisateurs ── Admin = tous / Responsable = sa région ──────────
router.get(
  "/",
  auth,
  requireRole("ADMIN", "RESPONSABLE_REGIONAL"),
  async (req, res) => {
    try {
      let result;
      if (req.user.role === "ADMIN") {
        result = await pool.query(
          "SELECT iduser,nom,email,role,region FROM Utilisateur ORDER BY nom",
        );
      } else {
        // Responsable voit uniquement les techniciens de sa région
        result = await pool.query(
          "SELECT iduser,nom,email,role,region FROM Utilisateur WHERE region=$1 AND role='TECHNICIEN' ORDER BY nom",
          [req.user.region],
        );
      }
      res.json(result.rows);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
);

// ── POST /api/utilisateurs — Créer un compte ────────────────────────────────
router.post(
  "/",
  auth,
  requireRole("ADMIN", "RESPONSABLE_REGIONAL"),
  async (req, res) => {
    const { nom, email, password, role, region } = req.body;
    if (!nom || !email || !password || !role)
      return res
        .status(400)
        .json({ error: "Tous les champs sont obligatoires" });

    // Responsable ne peut créer que des techniciens dans sa région
    if (req.user.role === "RESPONSABLE_REGIONAL") {
      if (role !== "TECHNICIEN")
        return res
          .status(403)
          .json({ error: "Un responsable ne peut créer que des techniciens" });
      if (region !== req.user.region)
        return res
          .status(403)
          .json({
            error: "Vous ne pouvez créer des techniciens que dans votre région",
          });
    }

    try {
      // Vérif unicité email
      const exists = await pool.query(
        "SELECT 1 FROM Utilisateur WHERE email=$1",
        [email.toLowerCase()],
      );
      if (exists.rows.length)
        return res.status(400).json({ error: "Email déjà utilisé" });

      const hash = await bcrypt.hash(password, 10);
      const result = await pool.query(
        `INSERT INTO Utilisateur (nom,email,motdepasse,role,region)
       VALUES ($1,$2,$3,$4,$5) RETURNING iduser,nom,email,role,region`,
        [nom.trim(), email.trim().toLowerCase(), hash, role, region || null],
      );
      res.status(201).json(result.rows[0]);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
);

// ── PUT /api/utilisateurs/:id — Modifier un compte ─────────────────────────
router.put(
  "/:id",
  auth,
  requireRole("ADMIN", "RESPONSABLE_REGIONAL"),
  async (req, res) => {
    const { nom, email, password, role, region } = req.body;

    // Responsable : peut modifier uniquement les techniciens de sa région
    if (req.user.role === "RESPONSABLE_REGIONAL") {
      const check = await pool.query(
        "SELECT role,region FROM Utilisateur WHERE iduser=$1",
        [req.params.id],
      );
      if (!check.rows.length)
        return res.status(404).json({ error: "Introuvable" });
      const u = check.rows[0];
      if (u.role !== "TECHNICIEN" || u.region !== req.user.region)
        return res
          .status(403)
          .json({
            error:
              "Vous ne pouvez modifier que les techniciens de votre région",
          });
      if (role && role !== "TECHNICIEN")
        return res
          .status(403)
          .json({
            error: "Vous ne pouvez pas changer le rôle d'un technicien",
          });
    }

    try {
      const updates = [];
      const values = [];
      let idx = 1;

      if (nom) {
        updates.push(`nom=$${idx++}`);
        values.push(nom.trim());
      }
      if (email) {
        updates.push(`email=$${idx++}`);
        values.push(email.trim().toLowerCase());
      }
      if (role) {
        updates.push(`role=$${idx++}`);
        values.push(role);
      }
      if (region !== undefined) {
        updates.push(`region=$${idx++}`);
        values.push(region || null);
      }
      if (password && password.trim()) {
        updates.push(`motdepasse=$${idx++}`);
        values.push(await bcrypt.hash(password, 10));
      }

      if (!updates.length)
        return res.status(400).json({ error: "Aucune modification" });

      values.push(req.params.id);
      await pool.query(
        `UPDATE Utilisateur SET ${updates.join(",")} WHERE iduser=$${idx}`,
        values,
      );
      res.json({ message: "Utilisateur modifié" });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
);

// ── DELETE /api/utilisateurs/:id — Admin uniquement ─────────────────────────
router.delete("/:id", auth, requireRole("ADMIN"), async (req, res) => {
  // Empêcher l'admin de se supprimer lui-même
  if (String(req.user.idUser) === String(req.params.id))
    return res
      .status(400)
      .json({ error: "Vous ne pouvez pas supprimer votre propre compte" });

  try {
    await pool.query("DELETE FROM Utilisateur WHERE iduser=$1", [
      req.params.id,
    ]);
    res.json({ message: "Utilisateur supprimé" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
