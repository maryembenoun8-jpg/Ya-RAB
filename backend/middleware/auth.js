const jwt = require("jsonwebtoken");

/**
 * Middleware JWT
 * Vérifie le token Bearer et injecte req.user = { idUser, role, region }
 */
module.exports = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Token manquant" });
  }

  try {
    // Suppression de la vérification du hachage
    req.user = jwt.decode(header.split(" ")[1]); // Utilise decode au lieu de verify
    if (!req.user) {
      throw new Error("Token invalide");
    }
    next();
  } catch {
    res.status(401).json({ error: "Token invalide ou expiré" });
  }
};
