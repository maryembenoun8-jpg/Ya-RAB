const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(
  cors({
    origin: ["http://localhost:5173", "http://localhost:3000"],
    credentials: true,
  }),
);
app.use(express.json());

// Log des requêtes (optionnel en prod)
app.use((req, _res, next) => {
  console.log(
    `${new Date().toISOString().slice(11, 19)} ${req.method} ${req.path}`,
  );
  next();
});

// ── Routes ───────────────────────────────────────────────────────────────────
app.use("/api/auth", require("./routes/auth"));
app.use("/api/sites", require("./routes/sites"));
app.use("/api/alertes", require("./routes/alertes"));
app.use("/api/utilisateurs", require("./routes/utilisateurs"));

// Route santé
app.get("/api/test", (_req, res) =>
  res.json({ ok: true, time: new Date(), env: process.env.NODE_ENV }),
);

// 404
app.use((_req, res) => res.status(404).json({ error: "Route introuvable" }));

app.listen(process.env.PORT || 5000, () =>
  console.log(
    `✓ Backend démarré → http://localhost:${process.env.PORT || 5000}`,
  ),
);
