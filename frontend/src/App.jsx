import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "leaflet/dist/leaflet.css";

import ProtectedRoute from "./components/ProtectedRoute";

// Pages communes
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Sites from "./pages/Sites";
import SiteDetail from "./pages/SiteDetail";
import Alertes from "./pages/Alertes";

// Pages Admin
import AdminUtilisateurs from "./pages/admin/AdminUtilisateurs";
import AdminStock from "./pages/admin/AdminStock";
import AdminRapports from "./pages/admin/AdminRapports";
import AdminConfig from "./pages/admin/AdminConfig";

// Pages Responsable
import RespTechniciens from "./pages/resp/RespTechniciens";
import RespStock from "./pages/resp/RespStock";
import RespRapports from "./pages/resp/RespRapports";

// Pages Technicien
import TechInterventions from "./pages/tech/TechInterventions";
import TechStock from "./pages/tech/TechStock";

export default function App() {
  return (
    <BrowserRouter>
      <ToastContainer position="top-right" autoClose={3000} theme="dark" />
      <Routes>
        {/* ── Publique ─────────────────────────────────────── */}
        <Route path="/" element={<Login />} />

        {/* ── Tous rôles connectés ─────────────────────────── */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/sites"
          element={
            <ProtectedRoute>
              <Sites />
            </ProtectedRoute>
          }
        />
        <Route
          path="/sites/:id"
          element={
            <ProtectedRoute>
              <SiteDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="/alertes"
          element={
            <ProtectedRoute>
              <Alertes />
            </ProtectedRoute>
          }
        />

        {/* ── ADMIN uniquement ─────────────────────────────── */}
        <Route
          path="/admin/utilisateurs"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <AdminUtilisateurs />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/stock"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <AdminStock />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/rapports"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <AdminRapports />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/config"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <AdminConfig />
            </ProtectedRoute>
          }
        />

        {/* ── RESPONSABLE_REGIONAL uniquement ──────────────── */}
        <Route
          path="/resp/techniciens"
          element={
            <ProtectedRoute allowedRoles={["RESPONSABLE_REGIONAL"]}>
              <RespTechniciens />
            </ProtectedRoute>
          }
        />
        <Route
          path="/resp/stock"
          element={
            <ProtectedRoute allowedRoles={["RESPONSABLE_REGIONAL"]}>
              <RespStock />
            </ProtectedRoute>
          }
        />
        <Route
          path="/resp/rapports"
          element={
            <ProtectedRoute allowedRoles={["RESPONSABLE_REGIONAL"]}>
              <RespRapports />
            </ProtectedRoute>
          }
        />

        {/* ── TECHNICIEN uniquement ────────────────────────── */}
        <Route
          path="/tech/interventions"
          element={
            <ProtectedRoute allowedRoles={["TECHNICIEN"]}>
              <TechInterventions />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tech/stock"
          element={
            <ProtectedRoute allowedRoles={["TECHNICIEN"]}>
              <TechStock />
            </ProtectedRoute>
          }
        />

        {/* ── URL inconnue ─────────────────────────────────── */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
