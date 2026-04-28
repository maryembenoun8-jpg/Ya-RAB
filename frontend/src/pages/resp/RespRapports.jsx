import { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const hdrs = () => ({
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

export default function RespRapports() {
  const [sites, setSites] = useState([]);
  const [alertes, setAlertes] = useState([]);
  const [rapports, setRapports] = useState([]);
  const [gen, setGen] = useState(false);
  const [form, setForm] = useState({ dateDebut: "", dateFin: "" });
  const region = localStorage.getItem("region");

  useEffect(() => {
    Promise.all([
      axios.get("/api/sites", { headers: hdrs() }),
      axios.get("/api/alertes", { headers: hdrs() }),
    ])
      .then(([rs, ra]) => {
        setSites(rs.data.filter((s) => s.region === region));
        setAlertes(
          ra.data.filter((a) =>
            rs.data
              .filter((s) => s.region === region)
              .some((s) => s.idsite === a.idsite),
          ),
        );
      })
      .catch(console.error);
  }, [region]);

  const generer = async () => {
    setGen(true);
    await new Promise((r) => setTimeout(r, 1000));
    setRapports([
      {
        id: Date.now(),
        date: new Date().toISOString(),
        nbsites: sites.length,
        nbalertes: alertes.length,
      },
      ...rapports,
    ]);
    toast.success(`✓ Rapport régional ${region} généré !`);
    setGen(false);
  };

  const pannes = sites.filter((s) => s.etatsante === "EN_PANNE").length;
  const tauxMoy = sites.length
    ? (
        sites.reduce((a, s) => a + Number(s.tauxoccupation || 0), 0) /
        sites.length
      ).toFixed(1)
    : 0;

  const inp = {
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: 8,
    color: "white",
    padding: "10px 12px",
    fontSize: 13,
    outline: "none",
    boxSizing: "border-box",
  };

  return (
    <div style={{ color: "white", fontFamily: "'Segoe UI',sans-serif" }}>
      <div style={{ marginBottom: 24 }}>
        <h2
          style={{ color: "#f1f5f9", fontSize: 20, fontWeight: 700, margin: 0 }}
        >
          Rapports régionaux — {region}
        </h2>
        <p style={{ color: "#475569", fontSize: 13, marginTop: 4 }}>
          Statistiques et exports de votre région
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4,1fr)",
          gap: 10,
          marginBottom: 24,
        }}
      >
        {[
          ["Sites", sites.length, "56,189,248", "📡"],
          ["En panne", pannes, "239,68,68", "🔴"],
          ["Taux moy.", `${tauxMoy}%`, "168,85,247", "📈"],
          ["Alertes", alertes.length, "250,204,21", "🔔"],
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
                style={{ fontSize: 24, fontWeight: 800, color: `rgb(${c})` }}
              >
                {v}
              </div>
              <span style={{ fontSize: 20 }}>{ic}</span>
            </div>
            <div style={{ fontSize: 11, color: "#64748b", marginTop: 3 }}>
              {l}
            </div>
          </div>
        ))}
      </div>

      <div
        style={{
          background: "rgba(15,23,42,0.7)",
          border: "1px solid rgba(56,189,248,0.15)",
          borderRadius: 14,
          padding: 22,
          marginBottom: 16,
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
          📊 GÉNÉRER RAPPORT — {region}
        </h3>
        <div
          style={{
            display: "flex",
            gap: 12,
            alignItems: "flex-end",
            flexWrap: "wrap",
          }}
        >
          {[
            ["dateDebut", "Date début"],
            ["dateFin", "Date fin"],
          ].map(([k, l]) => (
            <div key={k}>
              <label
                style={{
                  color: "#64748b",
                  fontSize: 11,
                  display: "block",
                  marginBottom: 5,
                }}
              >
                {l.toUpperCase()}
              </label>
              <input
                type="date"
                value={form[k]}
                onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                style={{ ...inp, width: 160 }}
              />
            </div>
          ))}
          <button
            onClick={generer}
            disabled={gen}
            style={{
              padding: "10px 24px",
              background: gen
                ? "rgba(2,132,199,0.3)"
                : "linear-gradient(135deg,#0284c7,#0ea5e9)",
              color: "white",
              border: "none",
              borderRadius: 9,
              fontSize: 13,
              fontWeight: 700,
              cursor: gen ? "wait" : "pointer",
            }}
          >
            {gen ? "⏳ Génération..." : "📊 Générer"}
          </button>
        </div>
      </div>

      {rapports.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {rapports.map((r) => (
            <div
              key={r.id}
              style={{
                background: "rgba(15,23,42,0.7)",
                border: "1px solid rgba(255,255,255,0.07)",
                borderRadius: 10,
                padding: "12px 16px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <div
                  style={{ fontWeight: 600, color: "#f1f5f9", fontSize: 13 }}
                >
                  Rapport régional — {region}
                </div>
                <div style={{ fontSize: 11, color: "#475569", marginTop: 2 }}>
                  {new Date(r.date).toLocaleDateString("fr-FR", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}{" "}
                  &nbsp;•&nbsp; {r.nbsites} sites &nbsp;•&nbsp; {r.nbalertes}{" "}
                  alertes
                </div>
              </div>
              <button
                style={{
                  background: "rgba(34,197,94,0.1)",
                  color: "#86efac",
                  border: "1px solid rgba(34,197,94,0.2)",
                  padding: "6px 14px",
                  borderRadius: 6,
                  fontSize: 12,
                  cursor: "pointer",
                  fontWeight: 600,
                }}
              >
                ⬇ Exporter
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
