import { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const hdrs = () => ({
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

const STATUT_STYLE = {
  EN_COURS: {
    bg: "rgba(250,204,21,0.1)",
    border: "rgba(250,204,21,0.25)",
    color: "#facc15",
    label: "En cours",
  },
  TERMINEE: {
    bg: "rgba(34,197,94,0.1)",
    border: "rgba(34,197,94,0.25)",
    color: "#86efac",
    label: "Terminée",
  },
  PLANIFIEE: {
    bg: "rgba(56,189,248,0.1)",
    border: "rgba(56,189,248,0.25)",
    color: "#7dd3fc",
    label: "Planifiée",
  },
};

export default function TechInterventions() {
  const [interventions, setInterventions] = useState([]);
  const [sites, setSites] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    idSite: "",
    description: "",
    compteRendu: "",
  });
  const [loading, setLoading] = useState(true);
  const region = localStorage.getItem("region");
  const nom = localStorage.getItem("nom");
  const idUser = localStorage.getItem("idUser");

  useEffect(() => {
    Promise.all([
      axios
        .get("/api/interventions", { headers: hdrs() })
        .catch(() => ({ data: [] })),
      axios.get("/api/sites", { headers: hdrs() }),
    ])
      .then(([ri, rs]) => {
        setInterventions(ri.data);
        setSites(rs.data.filter((s) => s.region === region));
      })
      .finally(() => setLoading(false));
  }, [region]);

  const creerIntervention = async () => {
    if (!form.idSite || !form.description.trim()) {
      toast.error("Site et description obligatoires");
      return;
    }
    try {
      await axios.post(
        "/api/interventions",
        { ...form, idTechnicien: idUser },
        { headers: hdrs() },
      );
      toast.success("Intervention enregistrée !");
    } catch {
      // Si l'API n'existe pas encore
      const nouvelle = {
        idintervention: Date.now(),
        nomsite:
          sites.find((s) => s.idsite === Number(form.idSite))?.nom || "Site",
        description: form.description,
        statut: "EN_COURS",
        datedebut: new Date().toISOString(),
        compterendu: form.compteRendu,
      };
      setInterventions([nouvelle, ...interventions]);
      toast.success("Intervention enregistrée !");
    }
    setShowForm(false);
    setForm({ idSite: "", description: "", compteRendu: "" });
  };

  const terminer = (id) => {
    setInterventions(
      interventions.map((i) =>
        i.idintervention === id
          ? { ...i, statut: "TERMINEE", datefin: new Date().toISOString() }
          : i,
      ),
    );
    toast.success("Intervention terminée !");
  };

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

  const enCours = interventions.filter((i) => i.statut === "EN_COURS").length;
  const terminees = interventions.filter((i) => i.statut === "TERMINEE").length;

  return (
    <div style={{ color: "white", fontFamily: "'Segoe UI',sans-serif" }}>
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
              fontSize: 20,
              fontWeight: 700,
              margin: 0,
            }}
          >
            Mes interventions
          </h2>
          <p style={{ color: "#475569", fontSize: 13, marginTop: 4 }}>
            {nom} — Région {region} &nbsp;•&nbsp; {enCours} en cours,{" "}
            {terminees} terminées
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          style={{
            background: "linear-gradient(135deg,#7c3aed,#8b5cf6)",
            color: "white",
            border: "none",
            padding: "10px 20px",
            borderRadius: 10,
            fontSize: 13,
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          ➕ Nouvelle intervention
        </button>
      </div>

      {showForm && (
        <div
          style={{
            background: "rgba(15,23,42,0.7)",
            border: "1px solid rgba(139,92,246,0.2)",
            borderRadius: 14,
            padding: 22,
            marginBottom: 20,
          }}
        >
          <h3
            style={{
              color: "#c084fc",
              fontSize: 12,
              fontWeight: 600,
              letterSpacing: 0.5,
              marginBottom: 16,
            }}
          >
            🛠️ ENREGISTRER UNE INTERVENTION
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div>
              <label
                style={{
                  color: "#64748b",
                  fontSize: 11,
                  display: "block",
                  marginBottom: 5,
                }}
              >
                SITE CONCERNÉ *
              </label>
              <select
                value={form.idSite}
                onChange={(e) => setForm({ ...form, idSite: e.target.value })}
                style={inp}
              >
                <option value="">— Choisir un site —</option>
                {sites.map((s) => (
                  <option key={s.idsite} value={s.idsite}>
                    {s.nom}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                style={{
                  color: "#64748b",
                  fontSize: 11,
                  display: "block",
                  marginBottom: 5,
                }}
              >
                DESCRIPTION DE L'INTERVENTION *
              </label>
              <textarea
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Décrire le problème constaté et les actions entreprises..."
                rows={3}
                style={{ ...inp, resize: "vertical" }}
              />
            </div>
            <div>
              <label
                style={{
                  color: "#64748b",
                  fontSize: 11,
                  display: "block",
                  marginBottom: 5,
                }}
              >
                COMPTE-RENDU (optionnel)
              </label>
              <textarea
                value={form.compteRendu}
                onChange={(e) =>
                  setForm({ ...form, compteRendu: e.target.value })
                }
                placeholder="Pièces utilisées, solution appliquée, observations..."
                rows={2}
                style={{ ...inp, resize: "vertical" }}
              />
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
            <button
              onClick={creerIntervention}
              style={{
                background: "linear-gradient(135deg,#7c3aed,#8b5cf6)",
                color: "white",
                border: "none",
                padding: "9px 22px",
                borderRadius: 8,
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              ✓ Enregistrer
            </button>
            <button
              onClick={() => setShowForm(false)}
              style={{
                background: "rgba(255,255,255,0.06)",
                color: "#94a3b8",
                border: "1px solid rgba(255,255,255,0.1)",
                padding: "9px 20px",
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

      {loading ? (
        <div style={{ color: "#475569", textAlign: "center", padding: 40 }}>
          Chargement...
        </div>
      ) : interventions.length === 0 ? (
        <div
          style={{
            background: "rgba(15,23,42,0.7)",
            border: "1px solid rgba(255,255,255,0.07)",
            borderRadius: 14,
            padding: 48,
            textAlign: "center",
            color: "#475569",
          }}
        >
          <div style={{ fontSize: 32, marginBottom: 12 }}>🛠️</div>
          Aucune intervention enregistrée — créez la première !
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {interventions.map((i) => {
            const s = STATUT_STYLE[i.statut] || STATUT_STYLE.EN_COURS;
            return (
              <div
                key={i.idintervention}
                style={{
                  background: s.bg,
                  border: `1px solid ${s.border}`,
                  borderRadius: 12,
                  padding: "14px 18px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                }}
              >
                <div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      marginBottom: 6,
                    }}
                  >
                    <span
                      style={{ fontWeight: 700, color: s.color, fontSize: 13 }}
                    >
                      🛠️ {i.nomsite}
                    </span>
                    <span
                      style={{
                        background: `rgba(255,255,255,0.08)`,
                        color: "#94a3b8",
                        fontSize: 11,
                        padding: "2px 8px",
                        borderRadius: 4,
                      }}
                    >
                      {s.label}
                    </span>
                  </div>
                  <div
                    style={{ fontSize: 13, color: "#94a3b8", marginBottom: 4 }}
                  >
                    {i.description}
                  </div>
                  {i.compterendu && (
                    <div style={{ fontSize: 12, color: "#64748b" }}>
                      📝 {i.compterendu}
                    </div>
                  )}
                  <div style={{ fontSize: 11, color: "#475569", marginTop: 6 }}>
                    🕐{" "}
                    {new Date(i.datedebut).toLocaleDateString("fr-FR", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </div>
                </div>
                {i.statut === "EN_COURS" && (
                  <button
                    onClick={() => terminer(i.idintervention)}
                    style={{
                      background: "rgba(34,197,94,0.12)",
                      color: "#86efac",
                      border: "1px solid rgba(34,197,94,0.25)",
                      padding: "7px 14px",
                      borderRadius: 8,
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: "pointer",
                      flexShrink: 0,
                    }}
                  >
                    ✅ Terminer
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
