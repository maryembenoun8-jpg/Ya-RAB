import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";

const hdrs = () => ({
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

function InfoRow({ label, value }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "10px 0",
        borderBottom: "1px solid rgba(255,255,255,0.05)",
        fontSize: 13,
      }}
    >
      <span style={{ color: "#64748b" }}>{label}</span>
      <span style={{ color: "#f1f5f9", fontWeight: 500 }}>{value || "—"}</span>
    </div>
  );
}

export default function SiteDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [site, setSite] = useState(null);
  const [alertes, setAlertes] = useState([]);
  const [loading, setLoading] = useState(true);

  // Mise à jour état (tous) + occupation (technicien + responsable)
  const [editEtat, setEditEtat] = useState(false);
  const [newEtat, setNewEtat] = useState("");
  const [newOccupee, setNewOccupee] = useState("");
  const [saving, setSaving] = useState(false);

  const role = localStorage.getItem("role");
  const canEdit = role === "ADMIN" || role === "RESPONSABLE_REGIONAL";
  const load = useCallback(() => {
    Promise.all([
      axios.get(`/api/sites/${id}`, { headers: hdrs() }),
      axios.get("/api/alertes", { headers: hdrs() }),
    ])
      .then(([rs, ra]) => {
        setSite(rs.data);
        setNewEtat(rs.data.etatsante);
        setNewOccupee(rs.data.superficieoccupee || "");
        setAlertes(ra.data.filter((a) => a.idsite === parseInt(id)));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]); // ← dépendance : id

  useEffect(() => {
    load();
  }, [id, load]); // ←

  const sauvegarderEtat = async () => {
    setSaving(true);
    try {
      const payload = { etatSante: newEtat };
      if (canEdit && newOccupee !== "")
        payload.superficieOccupee = Number(newOccupee);
      await axios.put(`/api/sites/${id}`, payload, { headers: hdrs() });
      toast.success("Site mis à jour !");
      setEditEtat(false);
      load();
    } catch (e) {
      toast.error(e.response?.data?.error || "Erreur");
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return (
      <div
        style={{
          color: "white",
          textAlign: "center",
          paddingTop: 80,
          fontFamily: "'Segoe UI',sans-serif",
        }}
      >
        <div style={{ fontSize: 32, marginBottom: 12 }}>⏳</div>
        Chargement du site...
      </div>
    );
  if (!site)
    return (
      <div style={{ color: "#fca5a5", textAlign: "center", paddingTop: 80 }}>
        Site introuvable
        <br />
        <button
          onClick={() => navigate("/sites")}
          style={{
            marginTop: 16,
            background: "#1e293b",
            color: "#60a5fa",
            border: "none",
            padding: "8px 18px",
            borderRadius: 8,
            cursor: "pointer",
          }}
        >
          ← Retour
        </button>
      </div>
    );

  const taux = Number(site.tauxoccupation) || 0;
  const tauxColor = taux > 90 ? "#ef4444" : taux > 80 ? "#f97316" : "#22c55e";
  const etatStyle =
    {
      OPERATIONNEL: {
        bg: "rgba(34,197,94,0.12)",
        border: "rgba(34,197,94,0.3)",
        color: "#86efac",
      },
      EN_PANNE: {
        bg: "rgba(239,68,68,0.12)",
        border: "rgba(239,68,68,0.3)",
        color: "#fca5a5",
      },
      EN_MAINTENANCE: {
        bg: "rgba(249,115,22,0.12)",
        border: "rgba(249,115,22,0.3)",
        color: "#fed7aa",
      },
    }[site.etatsante] || {};

  const inp = {
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: 8,
    color: "white",
    padding: "9px 12px",
    fontSize: 13,
    outline: "none",
  };

  return (
    <div style={{ color: "white", fontFamily: "'Segoe UI',sans-serif" }}>
      {/* Retour */}
      <button
        onClick={() => navigate("/sites")}
        style={{
          background: "rgba(255,255,255,0.05)",
          border: "1px solid rgba(255,255,255,0.1)",
          color: "#94a3b8",
          padding: "7px 16px",
          borderRadius: 8,
          fontSize: 13,
          cursor: "pointer",
          marginBottom: 20,
          display: "flex",
          alignItems: "center",
          gap: 6,
        }}
      >
        ← Retour aux sites
      </button>

      {/* En-tête */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          marginBottom: 24,
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <div>
          <h2
            style={{
              color: "#f1f5f9",
              fontSize: 26,
              fontWeight: 800,
              margin: 0,
            }}
          >
            {site.nom}
          </h2>
          <p style={{ color: "#64748b", fontSize: 14, marginTop: 6 }}>
            📍 {site.region} &nbsp;•&nbsp; GPS :{" "}
            {Number(site.latitude).toFixed(4)},{" "}
            {Number(site.longitude).toFixed(4)}
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <span
            style={{
              background: etatStyle.bg,
              border: `1px solid ${etatStyle.border}`,
              color: etatStyle.color,
              padding: "6px 16px",
              borderRadius: 20,
              fontSize: 13,
              fontWeight: 600,
              letterSpacing: 0.3,
            }}
          >
            {site.etatsante}
          </span>
          {/* Bouton mise à jour état — tous rôles */}
          <button
            onClick={() => setEditEtat(!editEtat)}
            style={{
              background: editEtat ? "#334155" : "rgba(56,189,248,0.12)",
              color: editEtat ? "#94a3b8" : "#38bdf8",
              border: "1px solid rgba(56,189,248,0.2)",
              padding: "6px 14px",
              borderRadius: 8,
              fontSize: 12,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {editEtat ? "✕ Annuler" : "✏️ Mettre à jour"}
          </button>
        </div>
      </div>

      {/* Panneau de mise à jour */}
      {editEtat && (
        <div
          style={{
            background: "rgba(30,41,59,0.9)",
            border: "1px solid rgba(56,189,248,0.2)",
            borderRadius: 14,
            padding: 20,
            marginBottom: 20,
            boxShadow: "0 8px 24px rgba(0,0,0,0.3)",
          }}
        >
          <h3
            style={{
              color: "#94a3b8",
              fontSize: 12,
              fontWeight: 600,
              letterSpacing: 0.5,
              marginBottom: 14,
            }}
          >
            ✏️ MISE À JOUR DU SITE
          </h3>
          <div
            style={{
              display: "flex",
              gap: 12,
              flexWrap: "wrap",
              alignItems: "flex-end",
            }}
          >
            <div>
              <label
                style={{
                  color: "#64748b",
                  fontSize: 11,
                  display: "block",
                  marginBottom: 5,
                }}
              >
                ÉTAT DE SANTÉ
              </label>
              <select
                value={newEtat}
                onChange={(e) => setNewEtat(e.target.value)}
                style={{ ...inp, cursor: "pointer" }}
              >
                <option value="OPERATIONNEL">✅ Opérationnel</option>
                <option value="EN_MAINTENANCE">🟠 En maintenance</option>
                <option value="EN_PANNE">🔴 En panne</option>
              </select>
            </div>
            {canEdit && (
              <div>
                <label
                  style={{
                    color: "#64748b",
                    fontSize: 11,
                    display: "block",
                    marginBottom: 5,
                  }}
                >
                  SUPERFICIE OCCUPÉE (m²)
                </label>
                <input
                  type="number"
                  value={newOccupee}
                  onChange={(e) => setNewOccupee(e.target.value)}
                  placeholder={`Max: ${site.superficietotale} m²`}
                  style={{ ...inp, width: 180 }}
                />
              </div>
            )}
            <button
              onClick={sauvegarderEtat}
              disabled={saving}
              style={{
                background: saving
                  ? "rgba(2,132,199,0.3)"
                  : "linear-gradient(135deg,#0284c7,#0ea5e9)",
                color: "white",
                border: "none",
                padding: "9px 20px",
                borderRadius: 8,
                fontSize: 13,
                fontWeight: 600,
                cursor: saving ? "wait" : "pointer",
              }}
            >
              {saving ? "⏳ Sauvegarde..." : "✓ Sauvegarder"}
            </button>
          </div>
        </div>
      )}

      {/* Grille infos + taux */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 16,
          marginBottom: 24,
        }}
      >
        {/* Informations */}
        <div
          style={{
            background: "rgba(30,41,59,0.8)",
            border: "1px solid rgba(255,255,255,0.07)",
            borderRadius: 16,
            padding: 24,
          }}
        >
          <h3
            style={{
              color: "#64748b",
              fontSize: 11,
              fontWeight: 600,
              letterSpacing: 0.8,
              marginBottom: 16,
            }}
          >
            INFORMATIONS GÉNÉRALES
          </h3>
          <InfoRow label="Région" value={site.region} />
          <InfoRow
            label="Superficie totale"
            value={`${site.superficietotale || 0} m²`}
          />
          <InfoRow
            label="Superficie occupée"
            value={`${site.superficieoccupee || 0} m²`}
          />
          <InfoRow label="Taux d'occupation" value={`${taux.toFixed(1)} %`} />
          <InfoRow label="État" value={site.etatsante} />
          <InfoRow label="ID site" value={`#${site.idsite}`} />
        </div>

        {/* Taux d'occupation */}
        <div
          style={{
            background: "rgba(30,41,59,0.8)",
            border: "1px solid rgba(255,255,255,0.07)",
            borderRadius: 16,
            padding: 24,
          }}
        >
          <h3
            style={{
              color: "#64748b",
              fontSize: 11,
              fontWeight: 600,
              letterSpacing: 0.8,
              marginBottom: 20,
            }}
          >
            TAUX D'OCCUPATION
          </h3>
          <div style={{ textAlign: "center", marginBottom: 20 }}>
            <div
              style={{
                fontSize: 72,
                fontWeight: 900,
                color: tauxColor,
                lineHeight: 1,
                letterSpacing: -2,
              }}
            >
              {taux.toFixed(1)}
            </div>
            <div
              style={{
                fontSize: 20,
                color: tauxColor,
                marginTop: -4,
                fontWeight: 600,
              }}
            >
              %
            </div>
          </div>
          <div
            style={{
              height: 14,
              background: "rgba(255,255,255,0.08)",
              borderRadius: 7,
              overflow: "hidden",
              marginBottom: 12,
            }}
          >
            <div
              style={{
                width: `${Math.min(taux, 100)}%`,
                height: "100%",
                borderRadius: 7,
                background: `linear-gradient(90deg,${tauxColor}88,${tauxColor})`,
                boxShadow: `0 0 12px ${tauxColor}66`,
                transition: "width .6s ease",
              }}
            />
          </div>
          <div
            style={{
              textAlign: "center",
              fontSize: 14,
              fontWeight: 600,
              color: tauxColor,
              padding: "10px",
              borderRadius: 8,
              background: `${tauxColor}14`,
              border: `1px solid ${tauxColor}30`,
            }}
          >
            {taux > 90
              ? "⚠️ Saturation critique — action requise"
              : taux > 80
                ? "⚡ Occupation élevée — surveiller"
                : "✅ Taux normal"}
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: 12,
              fontSize: 11,
              color: "#475569",
            }}
          >
            <span>🟢 Normal (&lt;80%)</span>
            <span>🟠 Élevé (80-90%)</span>
            <span>🔴 Critique (&gt;90%)</span>
          </div>
        </div>
      </div>

      {/* Alertes du site */}
      <div
        style={{
          background: "rgba(30,41,59,0.8)",
          border: "1px solid rgba(255,255,255,0.07)",
          borderRadius: 16,
          padding: 24,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 16,
          }}
        >
          <h3
            style={{
              color: "#64748b",
              fontSize: 11,
              fontWeight: 600,
              letterSpacing: 0.8,
              margin: 0,
            }}
          >
            ALERTES DE CE SITE
          </h3>
          <span
            style={{
              background: "rgba(239,68,68,0.12)",
              border: "1px solid rgba(239,68,68,0.2)",
              color: "#fca5a5",
              fontSize: 11,
              padding: "2px 8px",
              borderRadius: 20,
              fontWeight: 600,
            }}
          >
            {alertes.length} alerte{alertes.length > 1 ? "s" : ""}
          </span>
        </div>

        {alertes.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "24px 0",
              color: "#475569",
              fontSize: 13,
            }}
          >
            ✅ Aucune alerte active pour ce site
          </div>
        ) : (
          alertes.map((a) => {
            const c = {
              PANNE: {
                bg: "rgba(239,68,68,0.1)",
                b: "rgba(239,68,68,0.2)",
                t: "#fca5a5",
              },
              SATURATION: {
                bg: "rgba(249,115,22,0.1)",
                b: "rgba(249,115,22,0.2)",
                t: "#fed7aa",
              },
            }[a.type] || {
              bg: "rgba(56,189,248,0.1)",
              b: "rgba(56,189,248,0.2)",
              t: "#7dd3fc",
            };
            return (
              <div
                key={a.idalerte}
                style={{
                  background: c.bg,
                  border: `1px solid ${c.b}`,
                  borderRadius: 10,
                  padding: "12px 16px",
                  marginBottom: 8,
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
                      marginBottom: 4,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 700,
                        color: c.t,
                        letterSpacing: 0.4,
                      }}
                    >
                      {a.type}
                    </span>
                    <span
                      style={{
                        fontSize: 11,
                        color: "#475569",
                        background: "rgba(255,255,255,0.05)",
                        padding: "1px 6px",
                        borderRadius: 4,
                      }}
                    >
                      {a.niveaucriticite}
                    </span>
                  </div>
                  <div style={{ fontSize: 13, color: "#94a3b8" }}>
                    {a.description}
                  </div>
                </div>
                <div
                  style={{
                    fontSize: 11,
                    color: "#475569",
                    flexShrink: 0,
                    marginLeft: 12,
                  }}
                >
                  {new Date(a.datecreation).toLocaleDateString("fr-FR")}
                </div>
              </div>
            );
          })
        )}
        <button
          onClick={() => navigate("/alertes")}
          style={{
            marginTop: 12,
            background: "rgba(239,68,68,0.1)",
            color: "#fca5a5",
            border: "1px solid rgba(239,68,68,0.2)",
            borderRadius: 8,
            padding: "8px 18px",
            fontSize: 12,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Gérer les alertes →
        </button>
      </div>
    </div>
  );
}
