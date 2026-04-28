import { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import { useNavigate } from "react-router-dom";
import L from "leaflet";
import axios from "axios";
import iconUrl from "leaflet/dist/images/marker-icon.png";
import iconShadow from "leaflet/dist/images/marker-shadow.png";

/* Fix icônes Leaflet + Vite */
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl,
  shadowUrl: iconShadow,
  iconRetinaUrl: iconUrl,
});

/* Icône colorée selon état */
const getIcon = (etat) =>
  L.divIcon({
    className: "",
    html: `<div style="
      width:16px;height:16px;border-radius:50%;
      background:${etat === "EN_PANNE" ? "#ef4444" : etat === "EN_MAINTENANCE" ? "#f97316" : "#22c55e"};
      border:2.5px solid white;
      box-shadow:0 2px 8px rgba(0,0,0,0.5),
                 0 0 0 4px ${etat === "EN_PANNE" ? "rgba(239,68,68,0.2)" : etat === "EN_MAINTENANCE" ? "rgba(249,115,22,0.2)" : "rgba(34,197,94,0.2)"}
    "></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
    popupAnchor: [0, -12],
  });

const hdrs = () => ({
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

function StatCard({ label, value, color, icon, onClick }) {
  return (
    <div
      onClick={onClick}
      style={{
        background: `rgba(30,41,59,0.8)`,
        border: `1px solid rgba(${color},0.2)`,
        borderRadius: 14,
        padding: "18px 20px",
        flex: 1,
        minWidth: 130,
        cursor: onClick ? "pointer" : "default",
        boxShadow: `0 4px 20px rgba(${color},0.08)`,
        transition: "transform .15s",
      }}
      onMouseEnter={(e) =>
        onClick && (e.currentTarget.style.transform = "translateY(-2px)")
      }
      onMouseLeave={(e) => (e.currentTarget.style.transform = "translateY(0)")}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
        }}
      >
        <div>
          <div
            style={{
              fontSize: 30,
              fontWeight: 800,
              color: `rgb(${color})`,
              lineHeight: 1.1,
            }}
          >
            {value}
          </div>
          <div
            style={{
              fontSize: 11,
              color: "#64748b",
              marginTop: 5,
              letterSpacing: 0.5,
            }}
          >
            {label}
          </div>
        </div>
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            fontSize: 16,
            background: `rgba(${color},0.12)`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [sites, setSites] = useState([]);
  const [alertes, setAlertes] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const role = localStorage.getItem("role");
  const region = localStorage.getItem("region");

  useEffect(() => {
    Promise.all([
      axios.get("/api/sites", { headers: hdrs() }),
      axios.get("/api/alertes", { headers: hdrs() }),
    ])
      .then(([rs, ra]) => {
        let s = rs.data;
        let a = ra.data;

        // ── Filtrage régional ──────────────────────────────────────────
        if (role === "RESPONSABLE_REGIONAL" && region) {
          s = s.filter((x) => x.region === region);
          a = a.filter(
            (x) =>
              x.region === region || s.some((st) => st.idsite === x.idsite),
          );
        }
        if (role === "TECHNICIEN") {
          // Le technicien ne voit que les sites de sa région
          if (region) {
            s = s.filter((x) => x.region === region);
            a = a.filter((x) => s.some((st) => st.idsite === x.idsite));
          }
        }

        setSites(s);
        setAlertes(a);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [role, region]); // ← ajouter les dépendances
  if (loading)
    return (
      <div style={{ color: "white", textAlign: "center", paddingTop: 80 }}>
        <div style={{ fontSize: 32, marginBottom: 12 }}>⏳</div>
        Chargement du tableau de bord...
      </div>
    );

  const pannes = sites.filter((s) => s.etatsante === "EN_PANNE").length;
  const maint = sites.filter((s) => s.etatsante === "EN_MAINTENANCE").length;
  const ok = sites.filter((s) => s.etatsante === "OPERATIONNEL").length;
  const tauxMoyen = sites.length
    ? (
        sites.reduce((a, s) => a + Number(s.tauxoccupation || 0), 0) /
        sites.length
      ).toFixed(1)
    : 0;

  const portee =
    role === "ADMIN"
      ? "Supervision nationale"
      : role === "RESPONSABLE_REGIONAL"
        ? `Supervision régionale — ${region}`
        : `Sites assignés — ${region}`;

  return (
    <div style={{ color: "white", fontFamily: "'Segoe UI',sans-serif" }}>
      {/* Titre + contexte rôle */}
      <div
        style={{
          background:
            "linear-gradient(135deg,rgba(2,132,199,0.1) 0%,transparent 60%)",
          border: "1px solid rgba(56,189,248,0.1)",
          borderRadius: 14,
          padding: "18px 22px",
          marginBottom: 24,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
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
            Tableau de bord
          </h2>
          <p style={{ color: "#475569", fontSize: 13, marginTop: 4 }}>
            {portee} —{" "}
            {new Date().toLocaleDateString("fr-FR", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>
        {/* Accès rapide selon rôle */}
        <div style={{ display: "flex", gap: 8 }}>
          {role === "ADMIN" && (
            <button
              onClick={() => navigate("/admin/utilisateurs")}
              style={{
                background: "rgba(56,189,248,0.1)",
                color: "#38bdf8",
                border: "1px solid rgba(56,189,248,0.2)",
                padding: "7px 14px",
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              👥 Gérer utilisateurs
            </button>
          )}
          {(role === "ADMIN" || role === "RESPONSABLE_REGIONAL") && (
            <button
              onClick={() =>
                navigate(
                  role === "ADMIN" ? "/admin/rapports" : "/resp/rapports",
                )
              }
              style={{
                background: "rgba(34,197,94,0.1)",
                color: "#86efac",
                border: "1px solid rgba(34,197,94,0.2)",
                padding: "7px 14px",
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              📊 Rapports
            </button>
          )}
          {role === "TECHNICIEN" && (
            <button
              onClick={() => navigate("/tech/interventions")}
              style={{
                background: "rgba(168,85,247,0.1)",
                color: "#c084fc",
                border: "1px solid rgba(168,85,247,0.2)",
                padding: "7px 14px",
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              🛠️ Mes interventions
            </button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div
        style={{ display: "flex", gap: 12, marginBottom: 24, flexWrap: "wrap" }}
      >
        <StatCard
          label="TOTAL SITES"
          value={sites.length}
          color="56,189,248"
          icon="📡"
          onClick={() => navigate("/sites")}
        />
        <StatCard
          label="EN PANNE"
          value={pannes}
          color="239,68,68"
          icon="🔴"
          onClick={() => navigate("/alertes")}
        />
        <StatCard
          label="MAINTENANCE"
          value={maint}
          color="249,115,22"
          icon="🟠"
        />
        <StatCard
          label="OPÉRATIONNELS"
          value={ok}
          color="34,197,94"
          icon="🟢"
        />
        <StatCard
          label="TAUX MOY. OCC."
          value={`${tauxMoyen}%`}
          color="168,85,247"
          icon="📈"
        />
        <StatCard
          label="ALERTES ACTIVES"
          value={alertes.length}
          color="250,204,21"
          icon="🔔"
          onClick={() => navigate("/alertes")}
        />
      </div>

      {/* Carte + Alertes */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 16 }}>
        {/* Carte Leaflet */}
        <div
          style={{
            borderRadius: 16,
            overflow: "hidden",
            border: "1px solid rgba(56,189,248,0.15)",
            boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
          }}
        >
          <div
            style={{
              background: "rgba(15,23,42,0.95)",
              padding: "12px 16px",
              display: "flex",
              alignItems: "center",
              gap: 10,
              borderBottom: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            <span style={{ fontSize: 14 }}>🗺</span>
            <span style={{ fontSize: 13, color: "#94a3b8", fontWeight: 500 }}>
              Carte {role === "ADMIN" ? "nationale" : `régionale — ${region}`}{" "}
              des sites
            </span>
            <div style={{ marginLeft: "auto", display: "flex", gap: 12 }}>
              {[
                ["#22c55e", "Opérationnel"],
                ["#f97316", "Maintenance"],
                ["#ef4444", "Panne"],
              ].map(([c, l]) => (
                <div
                  key={l}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                    fontSize: 11,
                    color: "#64748b",
                  }}
                >
                  <div
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      background: c,
                    }}
                  />
                  {l}
                </div>
              ))}
            </div>
          </div>
          <MapContainer
            center={[33.8869, 9.5375]}
            zoom={role === "ADMIN" ? 7 : 9}
            style={{ height: 420 }}
          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            {sites
              .filter((s) => s.latitude && s.longitude)
              .map((s) => (
                <Marker
                  key={s.idsite}
                  position={[+s.latitude, +s.longitude]}
                  icon={getIcon(s.etatsante)}
                >
                  <Popup>
                    <div style={{ minWidth: 190, fontFamily: "sans-serif" }}>
                      <div
                        style={{
                          fontWeight: 700,
                          fontSize: 14,
                          marginBottom: 8,
                          color: "#0f172a",
                        }}
                      >
                        {s.nom}
                      </div>
                      <table
                        style={{
                          width: "100%",
                          fontSize: 12,
                          borderCollapse: "collapse",
                        }}
                      >
                        {[
                          ["Région", s.region],
                          [
                            "Taux occ.",
                            `${Number(s.tauxoccupation).toFixed(1)}%`,
                          ],
                          ["État", s.etatsante],
                        ].map(([k, v]) => (
                          <tr key={k}>
                            <td
                              style={{
                                color: "#64748b",
                                paddingBottom: 3,
                                paddingRight: 12,
                              }}
                            >
                              {k}
                            </td>
                            <td style={{ fontWeight: 500, color: "#0f172a" }}>
                              {v}
                            </td>
                          </tr>
                        ))}
                      </table>
                      <div
                        style={{
                          marginTop: 8,
                          height: 4,
                          background: "#e2e8f0",
                          borderRadius: 2,
                        }}
                      >
                        <div
                          style={{
                            width: `${Number(s.tauxoccupation)}%`,
                            height: "100%",
                            borderRadius: 2,
                            background:
                              Number(s.tauxoccupation) > 90
                                ? "#ef4444"
                                : Number(s.tauxoccupation) > 80
                                  ? "#f97316"
                                  : "#22c55e",
                          }}
                        />
                      </div>
                      <button
                        // ✅ CORRIGÉ — utilise window.location pour naviguer depuis Popup
                        onClick={() =>
                          (window.location.href = `/sites/${s.idsite}`)
                        }
                        style={{
                          marginTop: 10,
                          width: "100%",
                          padding: "7px",
                          background: "#0284c7",
                          color: "white",
                          border: "none",
                          borderRadius: 6,
                          cursor: "pointer",
                          fontSize: 12,
                          fontWeight: 600,
                        }}
                      >
                        Voir le détail →
                      </button>
                    </div>
                  </Popup>
                </Marker>
              ))}
          </MapContainer>
        </div>

        {/* Alertes récentes */}
        <div
          style={{
            background: "rgba(30,41,59,0.8)",
            border: "1px solid rgba(255,255,255,0.07)",
            borderRadius: 16,
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              padding: "14px 16px",
              borderBottom: "1px solid rgba(255,255,255,0.06)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <span style={{ fontSize: 13, color: "#94a3b8", fontWeight: 500 }}>
              🔔 Alertes récentes
            </span>
            <span
              style={{
                background: "rgba(239,68,68,0.15)",
                color: "#fca5a5",
                fontSize: 11,
                padding: "2px 8px",
                borderRadius: 20,
                fontWeight: 600,
              }}
            >
              {alertes.length} actives
            </span>
          </div>
          <div style={{ flex: 1, overflowY: "auto", padding: 12 }}>
            {alertes.length === 0 ? (
              <div
                style={{
                  color: "#475569",
                  fontSize: 13,
                  textAlign: "center",
                  paddingTop: 30,
                }}
              >
                ✅ Aucune alerte active
              </div>
            ) : (
              alertes.slice(0, 10).map((a) => {
                const cfg = {
                  PANNE: {
                    bg: "rgba(239,68,68,0.12)",
                    b: "rgba(239,68,68,0.25)",
                    t: "#fca5a5",
                  },
                  SATURATION: {
                    bg: "rgba(249,115,22,0.12)",
                    b: "rgba(249,115,22,0.25)",
                    t: "#fed7aa",
                  },
                  ENERGETIQUE: {
                    bg: "rgba(56,189,248,0.10)",
                    b: "rgba(56,189,248,0.2)",
                    t: "#7dd3fc",
                  },
                }[a.type] || {
                  bg: "rgba(239,68,68,0.12)",
                  b: "rgba(239,68,68,0.25)",
                  t: "#fca5a5",
                };
                return (
                  <div
                    key={a.idalerte}
                    style={{
                      border: `1px solid ${cfg.b}`,
                      borderRadius: 10,
                      padding: "10px 12px",
                      marginBottom: 8,
                      background: cfg.bg,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: 4,
                      }}
                    >
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 700,
                          color: cfg.t,
                          letterSpacing: 0.5,
                        }}
                      >
                        {a.type}
                      </span>
                      <span style={{ fontSize: 10, color: "#475569" }}>
                        {a.niveaucriticite}
                      </span>
                    </div>
                    <div
                      style={{
                        fontSize: 12,
                        color: "#94a3b8",
                        fontWeight: 500,
                        marginBottom: 2,
                      }}
                    >
                      {a.nomsite}
                    </div>
                    <div style={{ fontSize: 11, color: "#475569" }}>
                      {a.description}
                    </div>
                  </div>
                );
              })
            )}
          </div>
          <div
            style={{
              padding: "10px 12px",
              borderTop: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            <button
              onClick={() => navigate("/alertes")}
              style={{
                width: "100%",
                padding: "9px",
                background: "rgba(239,68,68,0.15)",
                color: "#fca5a5",
                border: "1px solid rgba(239,68,68,0.25)",
                borderRadius: 8,
                cursor: "pointer",
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              Voir toutes les alertes →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
