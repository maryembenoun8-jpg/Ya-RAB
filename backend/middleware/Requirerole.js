/**
 * requireRole(...roles)
 * Usage : router.post("/", auth, requireRole("ADMIN","RESPONSABLE_REGIONAL"), handler)
 */
module.exports =
  (...roles) =>
  (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: "Non authentifié" });
    if (!roles.includes(req.user.role))
      return res
        .status(403)
        .json({ error: `Accès refusé — rôle requis : ${roles.join(" ou ")}` });
    next();
  };
