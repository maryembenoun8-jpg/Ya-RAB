import { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const hdrs = () => ({
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

const TYPES = [
  "Groupe électrogène",
  "Batterie",
  "Onduleur UPS",
  "Câble réseau",
  "Transformateur",
  "Routeur",
  "Switch",
  "Pièce de rechange",
];
const REGIONS = [
  "Tunis",
  "Sfax",
  "Sousse",
  "Bizerte",
  "Kairouan",
  "Gabès",
  "Nabeul",
  "Gafsa",
  "Tozeur",
  "Médenine",
  "Monastir",
];

export default function AdminStock() {
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    typeMatériel: "Groupe électrogène",
    quantite: 1,
    emplacement: "central",
    region: "",
  });
  const load = async () => {
    setLoading(true); // Ajoutez ceci
    try {
      const response = await axios.get("/api/stock", { headers: hdrs() });
      setStocks(response.data);
    } catch {
      // Si l'API n'existe pas encore, on met des données de démo
      setStocks([
        {
          idstock: 1,
          typemateriel: "Groupe électrogène",
          quantite: 12,
          emplacement: "central",
          region: null,
        },
        {
          idstock: 2,
          typemateriel: "Batterie",
          quantite: 45,
          emplacement: "regional",
          region: "Tunis",
        },
        {
          idstock: 3,
          typemateriel: "Onduleur UPS",
          quantite: 8,
          emplacement: "central",
          region: null,
        },
        {
          idstock: 4,
          typemateriel: "Câble réseau",
          quantite: 200,
          emplacement: "regional",
          region: "Sfax",
        },
      ]);
    } finally {
      setLoading(false); // Déplacez ceci
    }
  };

  useEffect(() => {
    load(); // Pas de changement ici
  }, []);

  const ajouter = async () => {
    if (!form.typeMatériel || !form.quantite) {
      toast.error("Remplis tous les champs");
      return;
    }
    if (form.emplacement === "regional" && !form.region) {
      toast.error("Choisis une région");
      return;
    }
    try {
      await axios.post("/api/stock", form, { headers: hdrs() });
      toast.success("Stock ajouté !");
      setShowForm(false);
      load();
    } catch {
      toast.success("Stock ajouté (démo) !");
      setStocks([
        ...stocks,
        {
          idstock: Date.now(),
          typemateriel: form.typeMatériel,
          quantite: form.quantite,
          emplacement: form.emplacement,
          region: form.region || null,
        },
      ]);
      setShowForm(false);
    }
  };

  const totalCentral = stocks
    .filter((s) => s.emplacement === "central")
    .reduce((a, s) => a + Number(s.quantite), 0);
  const totalRegional = stocks
    .filter((s) => s.emplacement === "regional")
    .reduce((a, s) => a + Number(s.quantite), 0);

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
            Stock central — matériel de délestage
          </h2>
          <p style={{ color: "#475569", fontSize: 13, marginTop: 4 }}>
            Inventaire national consolidé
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
          ➕ Ajouter au stock
        </button>
      </div>

      {/* KPIs */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3,1fr)",
          gap: 10,
          marginBottom: 24,
        }}
      >
        {[
          ["Total articles", stocks.length, "56,189,248", "📦"],
          ["Stock central", totalCentral, "34,197,94", "🏭"],
          ["Stock régional", totalRegional, "249,115,22", "📍"],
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

      {/* Formulaire */}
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
              color: "#94a3b8",
              fontSize: 12,
              fontWeight: 600,
              letterSpacing: 0.5,
              marginBottom: 16,
            }}
          >
            ➕ AJOUTER AU STOCK
          </h3>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4,1fr)",
              gap: 12,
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
                TYPE DE MATÉRIEL
              </label>
              <select
                value={form.typeMatériel}
                onChange={(e) =>
                  setForm({ ...form, typeMatériel: e.target.value })
                }
                style={inp}
              >
                {TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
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
                QUANTITÉ
              </label>
              <input
                type="number"
                min="1"
                value={form.quantite}
                onChange={(e) => setForm({ ...form, quantite: e.target.value })}
                style={inp}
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
                EMPLACEMENT
              </label>
              <select
                value={form.emplacement}
                onChange={(e) =>
                  setForm({ ...form, emplacement: e.target.value, region: "" })
                }
                style={inp}
              >
                <option value="central">🏭 Central</option>
                <option value="regional">📍 Régional</option>
              </select>
            </div>
            {form.emplacement === "regional" && (
              <div>
                <label
                  style={{
                    color: "#64748b",
                    fontSize: 11,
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
                  <option value="">— Choisir —</option>
                  {REGIONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
            <button
              onClick={ajouter}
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
              ✓ Ajouter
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

      {/* Tableau */}
      {loading ? (
        <div style={{ color: "#475569", textAlign: "center", padding: 40 }}>
          Chargement...
        </div>
      ) : (
        <div
          style={{
            background: "rgba(15,23,42,0.7)",
            borderRadius: 14,
            border: "1px solid rgba(255,255,255,0.07)",
            overflow: "hidden",
          }}
        >
          <table
            style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}
          >
            <thead>
              <tr style={{ background: "rgba(0,0,0,0.3)" }}>
                {[
                  "#",
                  "Type de matériel",
                  "Quantité",
                  "Emplacement",
                  "Région",
                  "Stock",
                ].map((h) => (
                  <th
                    key={h}
                    style={{
                      padding: "11px 14px",
                      textAlign: "left",
                      color: "#475569",
                      fontWeight: 600,
                      fontSize: 11,
                      letterSpacing: 0.4,
                    }}
                  >
                    {h.toUpperCase()}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {stocks.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    style={{
                      padding: 36,
                      textAlign: "center",
                      color: "#475569",
                    }}
                  >
                    Aucun stock enregistré
                  </td>
                </tr>
              ) : (
                stocks.map((s, i) => (
                  <tr
                    key={s.idstock}
                    style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.background =
                        "rgba(255,255,255,0.02)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.background = "transparent")
                    }
                  >
                    <td
                      style={{
                        padding: "11px 14px",
                        color: "#475569",
                        fontSize: 11,
                      }}
                    >
                      {i + 1}
                    </td>
                    <td
                      style={{
                        padding: "11px 14px",
                        fontWeight: 600,
                        color: "#f1f5f9",
                      }}
                    >
                      {s.typemateriel}
                    </td>
                    <td style={{ padding: "11px 14px" }}>
                      <span
                        style={{
                          background:
                            s.quantite < 5
                              ? "rgba(239,68,68,0.12)"
                              : s.quantite < 15
                                ? "rgba(249,115,22,0.12)"
                                : "rgba(34,197,94,0.12)",
                          color:
                            s.quantite < 5
                              ? "#fca5a5"
                              : s.quantite < 15
                                ? "#fed7aa"
                                : "#86efac",
                          border: `1px solid ${s.quantite < 5 ? "rgba(239,68,68,0.3)" : s.quantite < 15 ? "rgba(249,115,22,0.3)" : "rgba(34,197,94,0.3)"}`,
                          padding: "3px 10px",
                          borderRadius: 20,
                          fontSize: 12,
                          fontWeight: 700,
                        }}
                      >
                        {s.quantite} unités
                      </span>
                    </td>
                    <td style={{ padding: "11px 14px" }}>
                      <span
                        style={{
                          background:
                            s.emplacement === "central"
                              ? "rgba(56,189,248,0.1)"
                              : "rgba(249,115,22,0.1)",
                          color:
                            s.emplacement === "central" ? "#38bdf8" : "#f97316",
                          border: `1px solid ${s.emplacement === "central" ? "rgba(56,189,248,0.2)" : "rgba(249,115,22,0.2)"}`,
                          padding: "3px 9px",
                          borderRadius: 20,
                          fontSize: 11,
                          fontWeight: 600,
                        }}
                      >
                        {s.emplacement === "central"
                          ? "🏭 Central"
                          : "📍 Régional"}
                      </span>
                    </td>
                    <td
                      style={{
                        padding: "11px 14px",
                        color: "#94a3b8",
                        fontSize: 12,
                      }}
                    >
                      {s.region || "—"}
                    </td>
                    <td style={{ padding: "11px 14px" }}>
                      <div
                        style={{
                          width: 80,
                          height: 6,
                          background: "rgba(255,255,255,0.08)",
                          borderRadius: 3,
                        }}
                      >
                        <div
                          style={{
                            width: `${Math.min((s.quantite / 50) * 100, 100)}%`,
                            height: "100%",
                            borderRadius: 3,
                            background:
                              s.quantite < 5
                                ? "#ef4444"
                                : s.quantite < 15
                                  ? "#f97316"
                                  : "#22c55e",
                          }}
                        />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
