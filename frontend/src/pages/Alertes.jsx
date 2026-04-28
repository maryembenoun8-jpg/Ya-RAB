import { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const hdrs = () => ({
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

const TYPE_CONFIG = {
  PANNE: {
    bg: "rgba(239,68,68,0.1)",
    border: "rgba(239,68,68,0.25)",
    color: "#fca5a5",
    icon: "🔴",
  },
  SATURATION: {
    bg: "rgba(249,115,22,0.1)",
    border: "rgba(249,115,22,0.25)",
    color: "#fed7aa",
    icon: "🟠",
  },
  ENERGETIQUE: {
    bg: "rgba(56,189,248,0.08)",
    border: "rgba(56,189,248,0.2)",
    color: "#7dd3fc",
    icon: "⚡",
  },
};

const NIVEAUX = {
  CRITIQUE: { color: "#ef4444", bg: "rgba(239,68,68,0.15)" },
  HAUTE: { color: "#f97316", bg: "rgba(249,115,22,0.15)" },
  MOYENNE: { color: "#38bdf8", bg: "rgba(56,189,248,0.12)" },
};

function FilterTab({ label, active, count, onClick, color }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: "8px 18px",
        borderRadius: 8,
        fontSize: 13,
        cursor: "pointer",
        border: `1px solid ${active ? color + "55" : "rgba(255,255,255,0.08)"}`,
        background: active ? color + "18" : "rgba(30,41,59,0.6)",
        color: active ? color : "#64748b",
        fontWeight: active ? 600 : 400,
        display: "flex",
        alignItems: "center",
        gap: 8,
        transition: "all .2s",
      }}
    >
      {label}
      {count > 0 && (
        <span
          style={{
            background: active ? color + "30" : "rgba(255,255,255,0.08)",
            color: active ? color : "#475569",
            fontSize: 11,
            fontWeight: 700,
            padding: "1px 7px",
            borderRadius: 20,
          }}
        >
          {count}
        </span>
      )}
    </button>
  );
}

export default function Alertes() {
  const [alertes, setAlertes] = useState([]);
  const [sites, setSites] = useState([]);
  const [filtre, setFiltre] = useState("ACTIVE");
  const [showForm, setShowForm] = useState(false);
  const [comment, setComment] = useState({ id: null, text: "" });
  const [form, setForm] = useState({
    type: "PANNE",
    niveauCriticite: "CRITIQUE",
    idSite: "",
    description: "",
  });
  const [loading, setLoading] = useState(true);

  const role = localStorage.getItem("role");
  const region = localStorage.getItem("region");

  // ── Droits ─────────────────────────────────────────────────────────────
  // Tous peuvent signaler une panne
  // Admin + Responsable peuvent changer le statut
  const canTraiter = role === "ADMIN" || role === "RESPONSABLE_REGIONAL";
  // Technicien peut marquer "résolue" ET ajouter commentaire
  const canResoudre = true;

  const load = () => {
    Promise.all([
      axios.get("/api/alertes", { headers: hdrs() }),
      axios.get("/api/sites", { headers: hdrs() }),
    ])
      .then(([ra, rs]) => {
        let a = ra.data;
        let s = rs.data;
        // Filtrage régional
        if (
          (role === "RESPONSABLE_REGIONAL" || role === "TECHNICIEN") &&
          region
        ) {
          s = s.filter((x) => x.region === region);
          const idsSites = new Set(s.map((x) => x.idsite));
          a = a.filter((x) => idsSites.has(x.idsite));
        }
        setAlertes(a);
        setSites(s);
      })
      .catch(() => toast.error("Erreur chargement"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    axios
      .get("/api/alertes", { headers: hdrs() })
      .then((r) => setAlertes(r.data))
      .catch(() => toast.error("Erreur chargement alertes"))
      .finally(() => setLoading(false)); // ← passe à false après
  }, []);

  const signaler = async () => {
    if (!form.idSite) {
      toast.error("Choisis un site");
      return;
    }
    if (!form.description.trim()) {
      toast.error("Ajoute une description");
      return;
    }
    try {
      await axios.post("/api/alertes", form, { headers: hdrs() });
      toast.success("✓ Panne signalée avec succès !");
      setShowForm(false);
      setForm({
        type: "PANNE",
        niveauCriticite: "CRITIQUE",
        idSite: "",
        description: "",
      });
      load();
    } catch {
      toast.error("Erreur lors du signalement");
    }
  };

  const changerStatut = async (id, statut) => {
    try {
      await axios.put(`/api/alertes/${id}`, { statut }, { headers: hdrs() });
      toast.success(`Statut → ${statut}`);
      load();
    } catch {
      toast.error("Erreur");
    }
  };

  const ajouterCommentaire = async (id) => {
    if (!comment.text.trim()) {
      toast.error("Commentaire vide");
      return;
    }
    try {
      await axios.put(
        `/api/alertes/${id}`,
        { commentaire: comment.text },
        { headers: hdrs() },
      );
      toast.success("Commentaire ajouté !");
      setComment({ id: null, text: "" });
      load();
    } catch {
      toast.error("Erreur");
    }
  };

  const alertesFiltrees = alertes.filter((a) => a.statut === filtre);
  const countActives = alertes.filter((a) => a.statut === "ACTIVE").length;
  const countTraitees = alertes.filter((a) => a.statut === "TRAITEE").length;
  const countResolues = alertes.filter((a) => a.statut === "RESOLUE").length;
  const critiques = alertes.filter(
    (a) => a.niveaucriticite === "CRITIQUE" && a.statut === "ACTIVE",
  ).length;

  const inp = {
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: 8,
    color: "white",
    padding: "9px 12px",
    fontSize: 13,
    width: "100%",
    outline: "none",
    boxSizing: "border-box",
  };

  return (
    <div style={{ color: "white", fontFamily: "'Segoe UI',sans-serif" }}>
      {/* En-tête */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          marginBottom: 24,
        }}
      >
        <div>
          <h2
            style={{
              color: "#f1f5f9",
              fontSize: 22,
              fontWeight: 700,
              margin: 0,
            }}
          >
            Gestion des alertes
          </h2>
          <p style={{ color: "#475569", fontSize: 13, marginTop: 4 }}>
            {countActives} alerte{countActives > 1 ? "s" : ""} active
            {countActives > 1 ? "s" : ""}
            {critiques > 0 && (
              <span
                style={{
                  marginLeft: 8,
                  background: "rgba(239,68,68,0.15)",
                  color: "#fca5a5",
                  fontSize: 11,
                  padding: "2px 8px",
                  borderRadius: 20,
                  fontWeight: 600,
                }}
              >
                🔴 {critiques} critique{critiques > 1 ? "s" : ""}
              </span>
            )}
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          style={{
            background: showForm
              ? "rgba(239,68,68,0.2)"
              : "linear-gradient(135deg,#dc2626,#ef4444)",
            color: showForm ? "#fca5a5" : "white",
            border: showForm ? "1px solid rgba(239,68,68,0.4)" : "none",
            padding: "10px 20px",
            borderRadius: 10,
            fontSize: 13,
            fontWeight: 600,
            cursor: "pointer",
            boxShadow: showForm ? "none" : "0 4px 16px rgba(239,68,68,0.3)",
          }}
        >
          {showForm ? "✕ Fermer" : "+ Signaler une panne"}
        </button>
      </div>

      {/* Formulaire signalement — tous rôles */}
      {showForm && (
        <div
          style={{
            background: "rgba(30,41,59,0.9)",
            border: "1px solid rgba(239,68,68,0.2)",
            borderRadius: 16,
            padding: 24,
            marginBottom: 24,
            boxShadow: "0 8px 32px rgba(239,68,68,0.1)",
          }}
        >
          <h3
            style={{
              color: "#fca5a5",
              fontSize: 13,
              fontWeight: 600,
              letterSpacing: 0.5,
              marginBottom: 16,
            }}
          >
            🔴 SIGNALER UNE PANNE
          </h3>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3,1fr)",
              gap: 12,
              marginBottom: 12,
            }}
          >
            <div>
              <label
                style={{
                  color: "#64748b",
                  fontSize: 11,
                  display: "block",
                  marginBottom: 5,
                  letterSpacing: 0.4,
                }}
              >
                TYPE D'ALERTE
              </label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                style={inp}
              >
                <option value="PANNE">🔴 PANNE</option>
                <option value="SATURATION">🟠 SATURATION</option>
                <option value="ENERGETIQUE">⚡ ENERGETIQUE</option>
              </select>
            </div>
            <div>
              <label
                style={{
                  color: "#64748b",
                  fontSize: 11,
                  display: "block",
                  marginBottom: 5,
                  letterSpacing: 0.4,
                }}
              >
                CRITICITÉ
              </label>
              <select
                value={form.niveauCriticite}
                onChange={(e) =>
                  setForm({ ...form, niveauCriticite: e.target.value })
                }
                style={inp}
              >
                <option value="CRITIQUE">🔥 CRITIQUE</option>
                <option value="HAUTE">⚠ HAUTE</option>
                <option value="MOYENNE">ℹ MOYENNE</option>
              </select>
            </div>
            <div>
              <label
                style={{
                  color: "#64748b",
                  fontSize: 11,
                  display: "block",
                  marginBottom: 5,
                  letterSpacing: 0.4,
                }}
              >
                SITE CONCERNÉ
              </label>
              <select
                value={form.idSite}
                onChange={(e) => setForm({ ...form, idSite: e.target.value })}
                style={inp}
              >
                <option value="">— Choisir un site —</option>
                {sites.map((s) => (
                  <option key={s.idsite} value={s.idsite}>
                    {s.nom} ({s.region})
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div style={{ marginBottom: 16 }}>
            <label
              style={{
                color: "#64748b",
                fontSize: 11,
                display: "block",
                marginBottom: 5,
                letterSpacing: 0.4,
              }}
            >
              DESCRIPTION
            </label>
            <textarea
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="Équipement concerné, symptômes observés, actions déjà tentées..."
              rows={3}
              style={{ ...inp, resize: "vertical" }}
              onFocus={(e) => (e.target.style.borderColor = "#ef4444")}
              onBlur={(e) =>
                (e.target.style.borderColor = "rgba(255,255,255,0.1)")
              }
            />
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button
              onClick={signaler}
              style={{
                background: "linear-gradient(135deg,#dc2626,#ef4444)",
                color: "white",
                border: "none",
                padding: "10px 24px",
                borderRadius: 8,
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
                boxShadow: "0 4px 14px rgba(239,68,68,0.3)",
              }}
            >
              🔴 Envoyer le signalement
            </button>
            <button
              onClick={() => setShowForm(false)}
              style={{
                background: "rgba(255,255,255,0.06)",
                color: "#94a3b8",
                border: "1px solid rgba(255,255,255,0.1)",
                padding: "10px 20px",
                borderRadius: 8,
                fontSize: 13,
                cursor: "pointer",
              }}
            >
              Annuler
            </button>
          </div>
        </div>
      )}

      {/* Onglets */}
      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        <FilterTab
          label="Actives"
          active={filtre === "ACTIVE"}
          count={countActives}
          onClick={() => setFiltre("ACTIVE")}
          color="#ef4444"
        />
        <FilterTab
          label="En cours"
          active={filtre === "TRAITEE"}
          count={countTraitees}
          onClick={() => setFiltre("TRAITEE")}
          color="#facc15"
        />
        <FilterTab
          label="Résolues"
          active={filtre === "RESOLUE"}
          count={countResolues}
          onClick={() => setFiltre("RESOLUE")}
          color="#22c55e"
        />
      </div>

      {/* Liste */}
      {loading ? (
        <div style={{ color: "#475569", textAlign: "center", padding: 40 }}>
          Chargement des alertes...
        </div>
      ) : alertesFiltrees.length === 0 ? (
        <div
          style={{
            background: "rgba(30,41,59,0.5)",
            border: "1px solid rgba(255,255,255,0.06)",
            borderRadius: 14,
            padding: 48,
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: 32, marginBottom: 12 }}>
            {filtre === "ACTIVE" ? "✅" : filtre === "TRAITEE" ? "⏳" : "🎉"}
          </div>
          <div style={{ color: "#475569", fontSize: 14 }}>
            {filtre === "ACTIVE"
              ? "Aucune alerte active en ce moment"
              : filtre === "TRAITEE"
                ? "Aucune alerte en cours de traitement"
                : "Aucune alerte résolue"}
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {alertesFiltrees.map((a) => {
            const c = TYPE_CONFIG[a.type] || TYPE_CONFIG.PANNE;
            const niv = NIVEAUX[a.niveaucriticite] || NIVEAUX.MOYENNE;
            return (
              <div
                key={a.idalerte}
                style={{
                  background: c.bg,
                  border: `1px solid ${c.border}`,
                  borderRadius: 14,
                  padding: "16px 20px",
                  transition: "transform .15s",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.transform = "translateX(2px)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.transform = "translateX(0)")
                }
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    gap: 16,
                  }}
                >
                  {/* Infos */}
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        marginBottom: 6,
                        flexWrap: "wrap",
                      }}
                    >
                      <span
                        style={{
                          fontSize: 13,
                          fontWeight: 700,
                          color: c.color,
                          letterSpacing: 0.4,
                        }}
                      >
                        {c.icon} {a.type}
                      </span>
                      <span
                        style={{
                          background: niv.bg,
                          color: niv.color,
                          fontSize: 11,
                          padding: "2px 8px",
                          borderRadius: 4,
                          fontWeight: 600,
                        }}
                      >
                        {a.niveaucriticite}
                      </span>
                      <span style={{ color: "#475569", fontSize: 12 }}>
                        📍 {a.nomsite || `Site #${a.idsite}`}
                      </span>
                    </div>
                    <div
                      style={{
                        fontSize: 13,
                        color: "#94a3b8",
                        lineHeight: 1.5,
                      }}
                    >
                      {a.description}
                    </div>
                    {a.commentaire && (
                      <div
                        style={{
                          marginTop: 8,
                          padding: "7px 10px",
                          background: "rgba(255,255,255,0.04)",
                          borderRadius: 7,
                          fontSize: 12,
                          color: "#64748b",
                          borderLeft: "2px solid rgba(56,189,248,0.4)",
                        }}
                      >
                        💬 {a.commentaire}
                      </div>
                    )}
                    <div
                      style={{ fontSize: 11, color: "#475569", marginTop: 6 }}
                    >
                      🕐{" "}
                      {new Date(a.datecreation).toLocaleDateString("fr-FR", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                  </div>

                  {/* Actions */}
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 6,
                      flexShrink: 0,
                      minWidth: 120,
                    }}
                  >
                    {/* Admin + Responsable → changer statut */}
                    {canTraiter && a.statut === "ACTIVE" && (
                      <button
                        onClick={() => changerStatut(a.idalerte, "TRAITEE")}
                        style={{
                          background: "rgba(250,204,21,0.12)",
                          color: "#facc15",
                          border: "1px solid rgba(250,204,21,0.25)",
                          padding: "7px 14px",
                          borderRadius: 8,
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        ⏳ Prendre en charge
                      </button>
                    )}

                    {/* Tous → marquer résolu */}
                    {canResoudre && a.statut !== "RESOLUE" && (
                      <button
                        onClick={() => changerStatut(a.idalerte, "RESOLUE")}
                        style={{
                          background: "rgba(34,197,94,0.12)",
                          color: "#86efac",
                          border: "1px solid rgba(34,197,94,0.25)",
                          padding: "7px 14px",
                          borderRadius: 8,
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        ✅ Marquer résolue
                      </button>
                    )}

                    {/* Technicien → ajouter commentaire d'intervention */}
                    {role === "TECHNICIEN" && a.statut !== "RESOLUE" && (
                      <button
                        onClick={() =>
                          setComment(
                            comment.id === a.idalerte
                              ? { id: null, text: "" }
                              : { id: a.idalerte, text: "" },
                          )
                        }
                        style={{
                          background: "rgba(56,189,248,0.1)",
                          color: "#7dd3fc",
                          border: "1px solid rgba(56,189,248,0.2)",
                          padding: "7px 14px",
                          borderRadius: 8,
                          fontSize: 12,
                          cursor: "pointer",
                        }}
                      >
                        💬 Commenter
                      </button>
                    )}

                    {a.statut === "RESOLUE" && (
                      <span
                        style={{
                          background: "rgba(34,197,94,0.1)",
                          color: "#86efac",
                          border: "1px solid rgba(34,197,94,0.2)",
                          padding: "7px 14px",
                          borderRadius: 8,
                          fontSize: 12,
                          fontWeight: 500,
                          textAlign: "center",
                        }}
                      >
                        ✓ Terminée
                      </span>
                    )}
                  </div>
                </div>

                {/* Zone commentaire technicien */}
                {comment.id === a.idalerte && (
                  <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
                    <input
                      value={comment.text}
                      onChange={(e) =>
                        setComment({ ...comment, text: e.target.value })
                      }
                      placeholder="Décrire l'intervention réalisée, pièces utilisées..."
                      style={{
                        flex: 1,
                        background: "rgba(255,255,255,0.05)",
                        border: "1px solid rgba(56,189,248,0.3)",
                        borderRadius: 8,
                        color: "white",
                        padding: "8px 12px",
                        fontSize: 13,
                        outline: "none",
                      }}
                      onKeyDown={(e) =>
                        e.key === "Enter" && ajouterCommentaire(a.idalerte)
                      }
                    />
                    <button
                      onClick={() => ajouterCommentaire(a.idalerte)}
                      style={{
                        background: "rgba(56,189,248,0.15)",
                        color: "#7dd3fc",
                        border: "1px solid rgba(56,189,248,0.25)",
                        padding: "8px 14px",
                        borderRadius: 8,
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      Envoyer
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
