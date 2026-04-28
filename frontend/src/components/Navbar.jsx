import { Link, useNavigate, useLocation } from "react-router-dom";

/**
 * Navbar dynamique selon le rôle :
 * - ADMIN            → Dashboard / Sites / Alertes / Admin (panel complet)
 * - RESPONSABLE_REGIONAL → Dashboard / Sites / Alertes / Rapports
 * - TECHNICIEN       → Dashboard / Sites / Alertes
 */
export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const role = localStorage.getItem("role");
  const nom = localStorage.getItem("nom");

  // ── Liens communs ─────────────────────────────────────────────────────
  const liens = [
    { to: "/dashboard", label: "Tableau de bord", icon: "📊" },
    { to: "/sites", label: "Sites", icon: "📡" },
    { to: "/alertes", label: "Alertes", icon: "🔔" },
  ];

  // ── Liens supplémentaires selon le rôle ───────────────────────────────
  const liensRole = [];

  if (role === "ADMIN") {
    liensRole.push(
      { to: "/admin/utilisateurs", label: "Utilisateurs", icon: "👥" },
      { to: "/admin/stock", label: "Stock", icon: "📦" },
      { to: "/admin/rapports", label: "Rapports", icon: "📈" },
      { to: "/admin/config", label: "Config", icon: "⚙️" },
    );
  }
  if (role === "RESPONSABLE_REGIONAL") {
    liensRole.push(
      { to: "/resp/techniciens", label: "Techniciens", icon: "🔧" },
      { to: "/resp/stock", label: "Stock", icon: "📦" },
      { to: "/resp/rapports", label: "Rapports", icon: "📈" },
    );
  }
  if (role === "TECHNICIEN") {
    liensRole.push(
      { to: "/tech/interventions", label: "Interventions", icon: "🛠️" },
      { to: "/tech/stock", label: "Stock", icon: "📦" },
    );
  }

  const allLinks = [...liens, ...liensRole];

  const labelRole =
    {
      ADMIN: "🔑 Admin",
      RESPONSABLE_REGIONAL: "📍 Resp. Régional",
      TECHNICIEN: "🔧 Technicien",
    }[role] || role;

  const colorRole =
    {
      ADMIN: "239,68,68",
      RESPONSABLE_REGIONAL: "249,115,22",
      TECHNICIEN: "56,189,248",
    }[role] || "56,189,248";

  return (
    <nav
      style={{
        background: "rgba(10,15,30,0.97)",
        backdropFilter: "blur(16px)",
        borderBottom: "1px solid rgba(56,189,248,0.1)",
        padding: "0 24px",
        height: 56,
        display: "flex",
        alignItems: "center",
        gap: 4,
        position: "sticky",
        top: 0,
        zIndex: 100,
        boxShadow: "0 2px 20px rgba(0,0,0,0.4)",
      }}
    >
      {/* ── Logo ── */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          marginRight: 16,
        }}
      >
        <div
          style={{
            width: 30,
            height: 30,
            borderRadius: 8,
            background: "linear-gradient(135deg,#0284c7,#0ea5e9)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 14,
            boxShadow: "0 2px 10px rgba(2,132,199,0.4)",
          }}
        >
          📡
        </div>
        <span style={{ color: "#38bdf8", fontWeight: 700, fontSize: 15 }}>
          TT Supervision
        </span>
      </div>

      {/* ── Liens ── */}
      <div style={{ display: "flex", gap: 2, overflowX: "auto", flex: 1 }}>
        {allLinks.map((l) => {
          const actif =
            location.pathname === l.to ||
            (l.to !== "/" && location.pathname.startsWith(l.to));
          return (
            <Link
              key={l.to}
              to={l.to}
              style={{
                color: actif ? "#f1f5f9" : "#64748b",
                textDecoration: "none",
                fontSize: 12,
                fontWeight: actif ? 600 : 400,
                padding: "5px 10px",
                borderRadius: 8,
                background: actif ? "rgba(56,189,248,0.12)" : "transparent",
                border: actif
                  ? "1px solid rgba(56,189,248,0.2)"
                  : "1px solid transparent",
                display: "flex",
                alignItems: "center",
                gap: 5,
                whiteSpace: "nowrap",
                transition: "all .15s",
              }}
            >
              <span style={{ fontSize: 13 }}>{l.icon}</span>
              {l.label}
            </Link>
          );
        })}
      </div>

      {/* ── Profil + déconnexion ── */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          marginLeft: 8,
        }}
      >
        <div
          style={{
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.07)",
            borderRadius: 8,
            padding: "4px 10px",
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontSize: 12,
          }}
        >
          <span style={{ color: "#94a3b8" }}>{nom}</span>
          <span
            style={{
              background: `rgba(${colorRole},0.12)`,
              color: `rgb(${colorRole})`,
              fontSize: 10,
              fontWeight: 700,
              padding: "1px 7px",
              borderRadius: 20,
              letterSpacing: 0.3,
            }}
          >
            {labelRole}
          </span>
        </div>
        <button
          onClick={() => {
            localStorage.clear();
            navigate("/");
          }}
          style={{
            background: "rgba(239,68,68,0.1)",
            color: "#fca5a5",
            border: "1px solid rgba(239,68,68,0.2)",
            padding: "5px 12px",
            borderRadius: 8,
            fontSize: 12,
            fontWeight: 500,
            cursor: "pointer",
          }}
        >
          Déconnexion
        </button>
      </div>
    </nav>
  );
}
