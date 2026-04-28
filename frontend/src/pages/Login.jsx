import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function Login() {
  const [email, setEmail] = useState("admin@tt.tn");
  const [password, setPassword] = useState("admin123");
  const [erreur, setErreur] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async () => {
    if (!email || !password) {
      setErreur("Remplis tous les champs");
      return;
    }
    setLoading(true);
    setErreur("");
    try {
      const res = await axios.post("/api/auth/login", {
        email,
        password,
      });
      const d = res.data;

      // ── Stockage complet (region nécessaire pour le filtrage régional) ──
      localStorage.setItem("token", d.token);
      localStorage.setItem("role", d.role);
      localStorage.setItem("nom", d.nom);
      localStorage.setItem("idUser", String(d.idUser));
      localStorage.setItem("region", d.region || "");

      navigate("/dashboard");
    } catch (err) {
      setErreur(
        err.response?.data?.error ||
          "Erreur de connexion — vérifie que le backend tourne",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background:
          "linear-gradient(135deg,#0a0f1e 0%,#0f172a 50%,#091020 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'Segoe UI',sans-serif",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Sphères décoratives */}
      {[...Array(6)].map((_, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            width: [280, 180, 120, 220, 160, 100][i],
            height: [280, 180, 120, 220, 160, 100][i],
            borderRadius: "50%",
            background:
              "radial-gradient(circle,rgba(56,189,248,0.06) 0%,transparent 70%)",
            top: ["10%", "60%", "20%", "75%", "45%", "80%"][i],
            left: ["5%", "70%", "80%", "10%", "50%", "35%"][i],
            pointerEvents: "none",
          }}
        />
      ))}

      <div
        style={{
          background: "rgba(15,23,42,0.85)",
          backdropFilter: "blur(20px)",
          padding: "44px 40px",
          borderRadius: 20,
          width: 420,
          border: "1px solid rgba(56,189,248,0.15)",
          boxShadow:
            "0 24px 60px rgba(0,0,0,0.5),inset 0 1px 0 rgba(255,255,255,0.05)",
        }}
      >
        {/* Logo */}
        <div style={{ marginBottom: 32, textAlign: "center" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: 54,
              height: 54,
              borderRadius: 14,
              background: "linear-gradient(135deg,#0284c7,#0ea5e9)",
              marginBottom: 16,
              boxShadow: "0 8px 24px rgba(2,132,199,0.4)",
            }}
          >
            <span style={{ fontSize: 24 }}>📡</span>
          </div>
          <h1
            style={{
              color: "#f1f5f9",
              fontSize: 22,
              fontWeight: 700,
              margin: 0,
            }}
          >
            TT Supervision
          </h1>
          <p style={{ color: "#475569", fontSize: 13, marginTop: 6 }}>
            Plateforme de supervision Tunisie Telecom
          </p>
        </div>

        {/* Erreur */}
        {erreur && (
          <div
            style={{
              background: "rgba(239,68,68,0.12)",
              border: "1px solid rgba(239,68,68,0.3)",
              color: "#fca5a5",
              padding: "10px 14px",
              borderRadius: 8,
              fontSize: 13,
              marginBottom: 16,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <span>⚠</span> {erreur}
          </div>
        )}

        {/* Email */}
        <div style={{ marginBottom: 16 }}>
          <label
            style={{
              color: "#94a3b8",
              fontSize: 12,
              fontWeight: 500,
              display: "block",
              marginBottom: 6,
            }}
          >
            EMAIL
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{
              width: "100%",
              padding: "11px 14px",
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 10,
              color: "white",
              fontSize: 14,
              outline: "none",
              boxSizing: "border-box",
            }}
            onFocus={(e) => (e.target.style.borderColor = "#38bdf8")}
            onBlur={(e) =>
              (e.target.style.borderColor = "rgba(255,255,255,0.1)")
            }
          />
        </div>

        {/* Mot de passe */}
        <div style={{ marginBottom: 24 }}>
          <label
            style={{
              color: "#94a3b8",
              fontSize: 12,
              fontWeight: 500,
              display: "block",
              marginBottom: 6,
            }}
          >
            MOT DE PASSE
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleLogin()}
            style={{
              width: "100%",
              padding: "11px 14px",
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 10,
              color: "white",
              fontSize: 14,
              outline: "none",
              boxSizing: "border-box",
            }}
            onFocus={(e) => (e.target.style.borderColor = "#38bdf8")}
            onBlur={(e) =>
              (e.target.style.borderColor = "rgba(255,255,255,0.1)")
            }
          />
        </div>

        {/* Bouton */}
        <button
          onClick={handleLogin}
          disabled={loading}
          style={{
            width: "100%",
            padding: "13px",
            background: loading
              ? "rgba(2,132,199,0.4)"
              : "linear-gradient(135deg,#0284c7,#0ea5e9)",
            color: "white",
            border: "none",
            borderRadius: 10,
            fontSize: 15,
            fontWeight: 600,
            cursor: loading ? "wait" : "pointer",
            boxShadow: loading ? "none" : "0 4px 20px rgba(2,132,199,0.4)",
          }}
        >
          {loading ? "Connexion en cours..." : "Se connecter "}
        </button>

        {/* Comptes demo */}
        <div
          style={{
            marginTop: 20,
            padding: "12px 14px",
            background: "rgba(56,189,248,0.05)",
            border: "1px solid rgba(56,189,248,0.1)",
            borderRadius: 8,
            fontSize: 11,
            color: "#475569",
          }}
        >
          <div
            style={{ fontWeight: 600, color: "#64748b", marginBottom: 6 }}
          ></div>
          {[].map(([r, e, p, icon]) => (
            <div
              key={r}
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: 3,
              }}
            >
              <span>
                {icon} {r}
              </span>
              <span
                style={{ cursor: "pointer", color: "#38bdf8" }}
                onClick={() => {
                  setEmail(e);
                  setPassword(p);
                }}
              >
                {e}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
