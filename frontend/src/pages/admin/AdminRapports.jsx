import { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const hdrs = () => ({
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});
const REGIONS = [
  "Tunis",
  "Sfax",
  "Sousse",
  "Bizerte",
  "Kairouan",
  "Gabès",
  "Nabeul",
  "Gafsa",
  "Médenine",
];

export default function AdminRapports() {
  const [sites, setSites] = useState([]);
  const [alertes, setAlertes] = useState([]);
  const [rapports, setRapports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [gen, setGen] = useState(false);
  const [form, setForm] = useState({
    type: "GLOBAL",
    region: "",
    dateDebut: "",
    dateFin: "",
  });

  useEffect(() => {
    Promise.all([
      axios.get("/api/sites", { headers: hdrs() }),
      axios.get("/api/alertes", { headers: hdrs() }),
    ])
      .then(([rs, ra]) => {
        setSites(rs.data);
        setAlertes(ra.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const generer = async () => {
    setGen(true);
    try {
      // Simulation génération si l'API n'existe pas encore
      await new Promise((r) => setTimeout(r, 1200));
      const nouveau = {
        idrapport: Date.now(),
        type:
          form.type === "GLOBAL"
            ? "Rapport National"
            : `Rapport Régional — ${form.region}`,
        dategeneration: new Date().toISOString(),
        nbsites:
          form.type === "GLOBAL"
            ? sites.length
            : sites.filter((s) => s.region === form.region).length,
        nbalertes: alertes.length,
      };
      setRapports([nouveau, ...rapports]);
      toast.success("✓ Rapport généré !");
    } catch {
      toast.error("Erreur");
    } finally {
      setGen(false);
    }
  };

  const pannes = sites.filter((s) => s.etatsante === "EN_PANNE").length;
  const tauxMoyen = sites.length
    ? (
        sites.reduce((a, s) => a + Number(s.tauxoccupation || 0), 0) /
        sites.length
      ).toFixed(1)
    : 0;

  const parRegion = sites.reduce((acc, s) => {
    const r = s.region || "Inconnue";
    if (!acc[r]) acc[r] = { total: 0, pannes: 0 };
    acc[r].total++;
    if (s.etatsante === "EN_PANNE") acc[r].pannes++;
    return acc;
  }, {});

  const inp = {
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: 8,
    color: "white",
    padding: "10px 12px",
    fontSize: 13,
    outline: "none",
    width: "100%",
    boxSizing: "border-box",
  };

  return (
    <div style={{ color: "white", fontFamily: "'Segoe UI',sans-serif" }}>
      <div style={{ marginBottom: 24 }}>
        <h2
          style={{ color: "#f1f5f9", fontSize: 20, fontWeight: 700, margin: 0 }}
        >
          Rapports & exports nationaux
        </h2>
        <p style={{ color: "#475569", fontSize: 13, marginTop: 4 }}>
          Génération et consultation des rapports consolidés
        </p>
      </div>

      {/* KPIs */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4,1fr)",
          gap: 10,
          marginBottom: 24,
        }}
      >
        {[
          ["Sites actifs", sites.length, "56,189,248", "📡"],
          ["En panne", pannes, "239,68,68", "🔴"],
          ["Taux moy. occ.", `${tauxMoyen}%`, "168,85,247", "📈"],
          ["Alertes actives", alertes.length, "250,204,21", "🔔"],
        ].map(([l, v, c, ic]) => (
          <div
            key={l}
            style={{
              background: `rgba(${c},0.08)`,
              border: `1px solid rgba(${c},0.18)`,
              borderRadius: 12,
              padding: "14px 18px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <div
                style={{ fontSize: 26, fontWeight: 800, color: `rgb(${c})` }}
              >
                {v}
              </div>
              <span style={{ fontSize: 22 }}>{ic}</span>
            </div>
            <div style={{ fontSize: 11, color: "#64748b", marginTop: 3 }}>
              {l}
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        {/* Générateur */}
        <div
          style={{
            background: "rgba(15,23,42,0.7)",
            border: "1px solid rgba(56,189,248,0.15)",
            borderRadius: 14,
            padding: 22,
          }}
        >
          <h3
            style={{
              color: "#94a3b8",
              fontSize: 12,
              fontWeight: 600,
              letterSpacing: 0.5,
              marginBottom: 18,
            }}
          >
            📊 GÉNÉRER UN RAPPORT
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div>
              <label
                style={{
                  color: "#64748b",
                  fontSize: 11,
                  fontWeight: 600,
                  display: "block",
                  marginBottom: 8,
                }}
              >
                TYPE
              </label>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 8,
                }}
              >
                {[
                  ["GLOBAL", "🌍 National", "56,189,248"],
                  ["REGIONAL", "📍 Régional", "249,115,22"],
                ].map(([v, l, c]) => (
                  <button
                    key={v}
                    onClick={() => setForm({ ...form, type: v })}
                    style={{
                      padding: "10px",
                      borderRadius: 8,
                      cursor: "pointer",
                      textAlign: "left",
                      background:
                        form.type === v
                          ? `rgba(${c},0.14)`
                          : "rgba(255,255,255,0.04)",
                      border: `1px solid ${form.type === v ? `rgba(${c},0.4)` : "rgba(255,255,255,0.08)"}`,
                      color: form.type === v ? `rgb(${c})` : "#64748b",
                      fontWeight: form.type === v ? 600 : 400,
                      fontSize: 13,
                    }}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>
            {form.type === "REGIONAL" && (
              <div>
                <label
                  style={{
                    color: "#64748b",
                    fontSize: 11,
                    fontWeight: 600,
                    display: "block",
                    marginBottom: 5,
                  }}
                >
                  RÉGION
                </label>
                <select
                  value={form.region}
                  onChange={(e) => setForm({ ...form, region: e.target.value })}
                  style={inp}
                >
                  <option value="">— Toutes les régions —</option>
                  {REGIONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 10,
              }}
            >
              {[
                ["dateDebut", "DATE DÉBUT"],
                ["dateFin", "DATE FIN"],
              ].map(([k, l]) => (
                <div key={k}>
                  <label
                    style={{
                      color: "#64748b",
                      fontSize: 11,
                      fontWeight: 600,
                      display: "block",
                      marginBottom: 5,
                    }}
                  >
                    {l}
                  </label>
                  <input
                    type="date"
                    value={form[k]}
                    onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                    style={inp}
                  />
                </div>
              ))}
            </div>
            <div
              style={{
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.07)",
                borderRadius: 8,
                padding: "10px 12px",
              }}
            >
              <div
                style={{
                  fontSize: 11,
                  color: "#475569",
                  fontWeight: 600,
                  marginBottom: 6,
                }}
              >
                CONTENU DU RAPPORT
              </div>
              {[
                "Statistiques sites par région",
                "État des équipements",
                "Historique alertes",
                "Taux occupation moyen",
                "Indicateurs performance",
              ].map((item) => (
                <div
                  key={item}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    marginBottom: 4,
                  }}
                >
                  <span style={{ color: "#22c55e", fontSize: 11 }}>✓</span>
                  <span style={{ color: "#94a3b8", fontSize: 12 }}>{item}</span>
                </div>
              ))}
            </div>
            <button
              onClick={generer}
              disabled={gen}
              style={{
                padding: "12px",
                background: gen
                  ? "rgba(2,132,199,0.3)"
                  : "linear-gradient(135deg,#0284c7,#0ea5e9)",
                color: "white",
                border: "none",
                borderRadius: 9,
                fontSize: 14,
                fontWeight: 700,
                cursor: gen ? "wait" : "pointer",
              }}
            >
              {gen ? "⏳ Génération..." : "📊 Générer le rapport"}
            </button>
          </div>
        </div>

        {/* Stats par région */}
        <div
          style={{
            background: "rgba(15,23,42,0.7)",
            border: "1px solid rgba(255,255,255,0.07)",
            borderRadius: 14,
            padding: 22,
          }}
        >
          <h3
            style={{
              color: "#94a3b8",
              fontSize: 12,
              fontWeight: 600,
              letterSpacing: 0.5,
              marginBottom: 16,
            }}
          >
            🗺 STATISTIQUES PAR RÉGION
          </h3>
          {loading ? (
            <div style={{ color: "#475569", textAlign: "center", padding: 20 }}>
              Chargement...
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {Object.entries(parRegion).map(([region, data]) => (
                <div
                  key={region}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: "8px 10px",
                    borderRadius: 8,
                    background: "rgba(255,255,255,0.03)",
                    border: "1px solid rgba(255,255,255,0.05)",
                  }}
                >
                  <span
                    style={{
                      color: "#94a3b8",
                      fontSize: 12,
                      minWidth: 70,
                      fontWeight: 500,
                    }}
                  >
                    {region}
                  </span>
                  <div
                    style={{
                      flex: 1,
                      height: 6,
                      background: "rgba(255,255,255,0.08)",
                      borderRadius: 3,
                    }}
                  >
                    <div
                      style={{
                        width: `${(data.total / Math.max(...Object.values(parRegion).map((d) => d.total))) * 100}%`,
                        height: "100%",
                        borderRadius: 3,
                        background: "#38bdf8",
                      }}
                    />
                  </div>
                  <span
                    style={{
                      color: "#38bdf8",
                      fontSize: 12,
                      minWidth: 20,
                      fontWeight: 600,
                    }}
                  >
                    {data.total}
                  </span>
                  {data.pannes > 0 && (
                    <span
                      style={{
                        background: "rgba(239,68,68,0.12)",
                        color: "#fca5a5",
                        fontSize: 10,
                        padding: "1px 6px",
                        borderRadius: 4,
                      }}
                    >
                      🔴{data.pannes}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Historique rapports */}
          {rapports.length > 0 && (
            <div style={{ marginTop: 20 }}>
              <div
                style={{
                  color: "#64748b",
                  fontSize: 11,
                  fontWeight: 600,
                  letterSpacing: 0.4,
                  marginBottom: 10,
                }}
              >
                RAPPORTS GÉNÉRÉS
              </div>
              {rapports.map((r) => (
                <div
                  key={r.idrapport}
                  style={{
                    background: "rgba(255,255,255,0.03)",
                    border: "1px solid rgba(255,255,255,0.07)",
                    borderRadius: 9,
                    padding: "10px 12px",
                    marginBottom: 8,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontSize: 12,
                        fontWeight: 600,
                        color: "#f1f5f9",
                      }}
                    >
                      {r.type}
                    </div>
                    <div style={{ fontSize: 11, color: "#475569" }}>
                      {new Date(r.dategeneration).toLocaleDateString("fr-FR", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </div>
                  </div>
                  <button
                    style={{
                      background: "rgba(34,197,94,0.1)",
                      color: "#86efac",
                      border: "1px solid rgba(34,197,94,0.2)",
                      padding: "5px 12px",
                      borderRadius: 6,
                      fontSize: 11,
                      cursor: "pointer",
                      fontWeight: 600,
                    }}
                  >
                    ⬇ Export
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
