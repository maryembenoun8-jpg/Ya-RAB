import { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const hdrs = () => ({
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

export default function RespTechniciens() {
  const [techs, setTechs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ nom: "", email: "", password: "" });
  const region = localStorage.getItem("region");

  // Fonction pour charger les techniciens
  const load = async () => {
    setLoading(true);
    try {
      const response = await axios.get("/api/utilisateurs", {
        headers: hdrs(),
      });
      setTechs(response.data);
    } catch {
      toast.error("Erreur");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(); // Appelle la fonction load
  }, []); // Pas de dépendances, donc cela ne s'exécute qu'une fois

  const creer = async () => {
    if (!form.nom || !form.email || !form.password) {
      toast.error("Tous les champs sont obligatoires");
      return;
    }
    try {
      await axios.post(
        "/api/utilisateurs",
        { ...form, role: "TECHNICIEN", region },
        { headers: hdrs() },
      );
      toast.success(`Technicien ${form.nom} créé !`);
      setShowForm(false);
      setForm({ nom: "", email: "", password: "" });
      load(); // Recharge la liste des techniciens
    } catch (e) {
      toast.error(e.response?.data?.error || "Erreur");
    }
  };

  const supprimer = async (id, nom) => {
    if (!confirm(`Supprimer le technicien "${nom}" ?`)) return;
    try {
      await axios.delete(`/api/utilisateurs/${id}`, { headers: hdrs() });
      toast.success(`${nom} supprimé`);
      load(); // Recharge la liste des techniciens
    } catch (e) {
      toast.error(e.response?.data?.error || "Erreur");
    }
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
            Mes techniciens
          </h2>
          <p style={{ color: "#475569", fontSize: 13, marginTop: 4 }}>
            Région {region} — {techs.length} technicien
            {techs.length > 1 ? "s" : ""}
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          style={{
            background: "linear-gradient(135deg,#0284c7,#0ea5e9)",
            color: "white",
            border: "none",
            padding: "10px 20px",
            borderRadius: 10,
            fontSize: 13,
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          ➕ Créer un technicien
        </button>
      </div>

      {showForm && (
        <div
          style={{
            background: "rgba(15,23,42,0.7)",
            border: "1px solid rgba(56,189,248,0.2)",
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
            ➕ NOUVEAU TECHNICIEN — {region}
          </h3>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3,1fr)",
              gap: 12,
              marginBottom: 14,
            }}
          >
            {[
              ["nom", "Nom complet *"],
              ["email", "Email *"],
              ["password", "Mot de passe *"],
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
                  type={k === "password" ? "password" : "text"}
                  value={form[k]}
                  onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                  style={inp}
                />
              </div>
            ))}
          </div>
          <div
            style={{
              background: "rgba(56,189,248,0.06)",
              border: "1px solid rgba(56,189,248,0.1)",
              borderRadius: 8,
              padding: "8px 12px",
              marginBottom: 14,
              fontSize: 12,
              color: "#64748b",
            }}
          >
            📍 Ce technicien sera automatiquement assigné à la région{" "}
            <strong style={{ color: "#38bdf8" }}>{region}</strong>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button
              onClick={creer}
              style={{
                background: "linear-gradient(135deg,#0284c7,#0ea5e9)",
                color: "white",
                border: "none",
                padding: "9px 22px",
                borderRadius: 8,
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              ✓ Créer le compte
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
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {techs.length === 0 ? (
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
              <div style={{ fontSize: 32, marginBottom: 12 }}>🔧</div>
              Aucun technicien dans votre région — créez le premier !
            </div>
          ) : (
            techs.map((t) => (
              <div
                key={t.iduser}
                style={{
                  background: "rgba(15,23,42,0.7)",
                  border: "1px solid rgba(255,255,255,0.07)",
                  borderRadius: 12,
                  padding: "14px 18px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: "50%",
                      background: "rgba(56,189,248,0.12)",
                      border: "1px solid rgba(56,189,248,0.2)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 18,
                    }}
                  >
                    🔧
                  </div>
                  <div>
                    <div
                      style={{
                        fontWeight: 600,
                        color: "#f1f5f9",
                        fontSize: 14,
                      }}
                    >
                      {t.nom}
                    </div>
                    <div style={{ fontSize: 12, color: "#64748b" }}>
                      {t.email}
                    </div>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span
                    style={{
                      background: "rgba(34,197,94,0.1)",
                      color: "#86efac",
                      border: "1px solid rgba(34,197,94,0.2)",
                      fontSize: 10,
                      padding: "2px 8px",
                      borderRadius: 20,
                      fontWeight: 600,
                    }}
                  >
                    Actif
                  </span>
                  <button
                    onClick={() => supprimer(t.iduser, t.nom)}
                    style={{
                      background: "rgba(239,68,68,0.1)",
                      color: "#fca5a5",
                      border: "1px solid rgba(239,68,68,0.2)",
                      padding: "6px 10px",
                      borderRadius: 6,
                      fontSize: 11,
                      cursor: "pointer",
                    }}
                  >
                    🗑 Supprimer
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
