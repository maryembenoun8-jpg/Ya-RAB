import { Navigate } from "react-router-dom";
import Navbar from "./Navbar";

/**
 * ProtectedRoute
 * - Redirige vers "/" si pas de token
 * - allowedRoles (optionnel) : redirige vers /dashboard si rôle non autorisé
 */
export default function ProtectedRoute({ children, allowedRoles }) {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  // 1. Pas connecté → Login
  if (!token) return <Navigate to="/" replace />;

  // 2. Page réservée à certains rôles
  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div style={{ background: "#0a0f1e", minHeight: "100vh" }}>
      <Navbar />
      <main style={{ padding: "28px 32px", maxWidth: 1400, margin: "0 auto" }}>
        {children}
      </main>
    </div>
  );
}
