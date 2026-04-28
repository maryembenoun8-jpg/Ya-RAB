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
  "Tozeur",
  "Médenine",
  "Monastir",
  "Jendouba",
  "Kef",
];

const ROLE_STYLE = {
  ADMIN: { color: "239,68,68", icon: "🔑", label: "Admin" },
  RESPONSABLE_REGIONAL: {
    color: "249,115,22",
    icon: "📍",
    label: "Resp. Régional",
  },
  TECHNICIEN: { color: "56,189,248", icon: "🔧", label: "Technicien" },
};

function RoleBadge({ role }) {
  const s = ROLE_STYLE[role] || ROLE_STYLE.TECHNICIEN;
  return (
    <span
      style={{
        background: `rgba(${s.color},0.1)`,
        border: `1px solid rgba(${s.color},0.25)`,
        color: `rgb(${s.color})`,
        padding: "3px 9px",
        borderRadius: 20,
        fontSize: 11,
        fontWeight: 600,
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
      }}
    >
      {s.icon} {s.label}
    </span>
  );
}

function Modal({ utilisateur, onSave, onClose }) {
  const isEdit = !!utilisateur;
  const [form, setForm] = useState({
    nom: utilisateur?.nom || "",
    email: utilisateur?.email || "",
    password: "",
    role: utilisateur?.role || "TECHNICIEN",
    region: utilisateur?.region || "",
  });
  const [saving, setSaving] = useState(false);

  const inp = {
    width: "100%",
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: 8,
    color: "white",
    padding: "10px 13px",
    fontSize: 13,
    outline: "none",
    boxSizing: "border-box",
  };

  const save = async () => {
    if (!form.nom.trim()) {
      toast.error("Nom obligatoire");
      return;
    }
    if (!form.email.trim()) {
      toast.error("Email obligatoire");
      return;
    }
    if (!isEdit && !form.password) {
      toast.error("Mot de passe obligatoire");
      return;
    }
    if (form.role !== "ADMIN" && !form.region) {
      toast.error("Région obligatoire pour ce rôle");
      return;
    }
    setSaving(true);
    try {
      if (isEdit) {
        await axios.put(`/api/utilisateurs/${utilisateur.iduser}`, form, {
          headers: hdrs(),
        });
        toast.success("Utilisateur modifié !");
      } else {
        await axios.post("/api/utilisateurs", form, { headers: hdrs() });
        toast.success(`Compte créé pour ${form.nom} !`);
      }
      onSave();
    } catch (e) {
      toast.error(e.response?.data?.error || "Erreur");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.75)",
        backdropFilter: "blur(6px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 200,
        padding: 20,
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        style={{
          background: "#0f172a",
          border: "1px solid rgba(56,189,248,0.2)",
          borderRadius: 18,
          padding: "28px 32px",
          width: "100%",
          maxWidth: 480,
          boxShadow: "0 24px 60px rgba(0,0,0,0.6)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 24,
          }}
        >
          <h2
            style={{
              color: "#f1f5f9",
              fontSize: 17,
              fontWeight: 700,
              margin: 0,
            }}
          >
            {isEdit
              ? `✏️ Modifier — ${utilisateur.nom}`
              : "➕ Créer un utilisateur"}
          </h2>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              color: "#475569",
              fontSize: 20,
              cursor: "pointer",
            }}
          >
            ✕
          </button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {/* Nom */}
          <div>
            <label
              style={{
                color: "#64748b",
                fontSize: 11,
                fontWeight: 600,
                display: "block",
                marginBottom: 5,
                letterSpacing: 0.4,
              }}
            >
              NOM COMPLET *
            </label>
            <input
              value={form.nom}
              onChange={(e) => setForm({ ...form, nom: e.target.value })}
              placeholder="Ex: Ahmed Ben Ali"
              style={inp}
              onFocus={(e) => (e.target.style.borderColor = "#38bdf8")}
              onBlur={(e) =>
                (e.target.style.borderColor = "rgba(255,255,255,0.1)")
              }
            />
          </div>

          {/* Email */}
          <div>
            <label
              style={{
                color: "#64748b",
                fontSize: 11,
                fontWeight: 600,
                display: "block",
                marginBottom: 5,
                letterSpacing: 0.4,
              }}
            >
              EMAIL *
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="ahmed@tt.tn"
              style={inp}
              onFocus={(e) => (e.target.style.borderColor = "#38bdf8")}
              onBlur={(e) =>
                (e.target.style.borderColor = "rgba(255,255,255,0.1)")
              }
            />
          </div>

          {/* Mot de passe */}
          <div>
            <label
              style={{
                color: "#64748b",
                fontSize: 11,
                fontWeight: 600,
                display: "block",
                marginBottom: 5,
                letterSpacing: 0.4,
              }}
            >
              MOT DE PASSE {isEdit ? "(vide = inchangé)" : "*"}
            </label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder={
                isEdit
                  ? "Laisser vide pour ne pas changer"
                  : "Minimum 6 caractères"
              }
              style={inp}
              onFocus={(e) => (e.target.style.borderColor = "#38bdf8")}
              onBlur={(e) =>
                (e.target.style.borderColor = "rgba(255,255,255,0.1)")
              }
            />
          </div>

          {/* Rôle */}
          <div>
            <label
              style={{
                color: "#64748b",
                fontSize: 11,
                fontWeight: 600,
                display: "block",
                marginBottom: 5,
                letterSpacing: 0.4,
              }}
            >
              RÔLE *
            </label>
            <select
              value={form.role}
              onChange={(e) =>
                setForm({ ...form, role: e.target.value, region: "" })
              }
              style={{ ...inp, cursor: "pointer" }}
            >
              <option value="TECHNICIEN">🔧 Technicien</option>
              <option value="RESPONSABLE_REGIONAL">
                📍 Responsable Régional
              </option>
              <option value="ADMIN">🔑 Administrateur</option>
            </select>
            <div
              style={{
                marginTop: 6,
                padding: "6px 10px",
                background: "rgba(255,255,255,0.03)",
                borderRadius: 6,
                fontSize: 11,
                color: "#475569",
              }}
            >
              {form.role === "ADMIN" && "🔑 Accès complet — vue nationale"}
              {form.role === "RESPONSABLE_REGIONAL" &&
                "📍 Gestion des sites et techniciens de sa région"}
              {form.role === "TECHNICIEN" &&
                "🔧 Consultation et mise à jour des sites assignés"}
            </div>
          </div>

          {/* Région (si pas admin) */}
          {form.role !== "ADMIN" && (
            <div>
              <label
                style={{
                  color: "#64748b",
                  fontSize: 11,
                  fontWeight: 600,
                  display: "block",
                  marginBottom: 5,
                  letterSpacing: 0.4,
                }}
              >
                RÉGION *
              </label>
              <select
                value={form.region}
                onChange={(e) => setForm({ ...form, region: e.target.value })}
                style={{ ...inp, cursor: "pointer" }}
              >
                <option value="">— Choisir une région —</option>
                {REGIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
          <button
            onClick={save}
            disabled={saving}
            style={{
              flex: 1,
              padding: "11px",
              fontSize: 14,
              fontWeight: 700,
              borderRadius: 10,
              background: saving
                ? "rgba(2,132,199,0.3)"
                : "linear-gradient(135deg,#0284c7,#0ea5e9)",
              color: "white",
              border: "none",
              cursor: saving ? "wait" : "pointer",
            }}
          >
            {saving
              ? "⏳ Enregistrement..."
              : isEdit
                ? "✓ Enregistrer"
                : "✓ Créer le compte"}
          </button>
          <button
            onClick={onClose}
            style={{
              padding: "11px 20px",
              background: "rgba(255,255,255,0.05)",
              color: "#94a3b8",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 10,
              cursor: "pointer",
              fontSize: 13,
            }}
          >
            Annuler
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminUtilisateurs() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | "create" | {user obj}
  const [search, setSearch] = useState("");
  const [filtreRole, setFiltreRole] = useState("TOUS");
  const idMe = localStorage.getItem("idUser");
  const load = async () => {
    setLoading(true);
    try {
      const response = await axios.get("/api/utilisateurs", {
        headers: hdrs(),
      });
      setUsers(response.data);
    } catch {
      toast.error("Erreur chargement");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const supprimer = async (id, nom) => {
    if (String(id) === String(idMe)) {
      toast.error("Impossible de supprimer votre propre compte");
      return;
    }
    if (
      !confirm(
        `Supprimer le compte de "${nom}" ?\nCette action est irréversible.`,
      )
    )
      return;
    try {
      await axios.delete(`/api/utilisateurs/${id}`, { headers: hdrs() });
      toast.success(`Compte de ${nom} supprimé`);
      load();
    } catch (e) {
      toast.error(e.response?.data?.error || "Erreur");
    }
  };

  const usersFiltres = users.filter((u) => {
    const matchRole = filtreRole === "TOUS" || u.role === filtreRole;
    const matchSearch =
      u.nom.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      (u.region || "").toLowerCase().includes(search.toLowerCase());
    return matchRole && matchSearch;
  });

  const countBy = (r) => users.filter((u) => u.role === r).length;

  const inp = {
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: 8,
    color: "white",
    padding: "8px 13px",
    fontSize: 13,
    outline: "none",
  };

  return (
    <div style={{ color: "white", fontFamily: "'Segoe UI',sans-serif" }}>
      {/* En-tête */}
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
            Gestion des utilisateurs
          </h2>
          <p style={{ color: "#475569", fontSize: 13, marginTop: 4 }}>
            {users.length} comptes enregistrés
          </p>
        </div>
        <button
          onClick={() => setModal("create")}
          style={{
            background: "linear-gradient(135deg,#0284c7,#0ea5e9)",
            color: "white",
            border: "none",
            padding: "10px 20px",
            borderRadius: 10,
            fontSize: 13,
            fontWeight: 700,
            cursor: "pointer",
            boxShadow: "0 4px 16px rgba(2,132,199,0.35)",
          }}
        >
          ➕ Créer un utilisateur
        </button>
      </div>

      {/* KPIs */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3,1fr)",
          gap: 10,
          marginBottom: 20,
        }}
      >
        {[
          ["Administrateurs", "ADMIN", "239,68,68"],
          ["Resp. Régionaux", "RESPONSABLE_REGIONAL", "249,115,22"],
          ["Techniciens", "TECHNICIEN", "56,189,248"],
        ].map(([label, role, color]) => (
          <div
            key={role}
            onClick={() => setFiltreRole(filtreRole === role ? "TOUS" : role)}
            style={{
              background:
                filtreRole === role
                  ? `rgba(${color},0.12)`
                  : "rgba(15,23,42,0.7)",
              border: `1px solid rgba(${color},${filtreRole === role ? "0.35" : "0.15"})`,
              borderRadius: 12,
              padding: "14px 18px",
              cursor: "pointer",
              transition: "all .15s",
            }}
          >
            <div
              style={{
                fontSize: 26,
                fontWeight: 800,
                color: `rgb(${color})`,
                lineHeight: 1,
              }}
            >
              {countBy(role)}
            </div>
            <div style={{ fontSize: 11, color: "#64748b", marginTop: 4 }}>
              {label}
            </div>
          </div>
        ))}
      </div>

      {/* Filtres */}
      <div
        style={{
          display: "flex",
          gap: 10,
          marginBottom: 16,
          alignItems: "center",
        }}
      >
        <input
          placeholder="🔍 Rechercher nom, email, région..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ ...inp, width: 280 }}
        />
        <div style={{ display: "flex", gap: 6 }}>
          {[
            ["TOUS", "Tous"],
            ["ADMIN", "Admin"],
            ["RESPONSABLE_REGIONAL", "Responsable"],
            ["TECHNICIEN", "Technicien"],
          ].map(([v, l]) => (
            <button
              key={v}
              onClick={() => setFiltreRole(v)}
              style={{
                padding: "7px 14px",
                borderRadius: 7,
                fontSize: 12,
                cursor: "pointer",
                background:
                  filtreRole === v
                    ? "rgba(56,189,248,0.12)"
                    : "rgba(30,41,59,0.6)",
                border: `1px solid ${filtreRole === v ? "rgba(56,189,248,0.4)" : "rgba(255,255,255,0.1)"}`,
                color: filtreRole === v ? "#38bdf8" : "#64748b",
                fontWeight: filtreRole === v ? 600 : 400,
              }}
            >
              {l}
            </button>
          ))}
        </div>
        <span style={{ color: "#475569", fontSize: 12 }}>
          {usersFiltres.length} résultat{usersFiltres.length > 1 ? "s" : ""}
        </span>
      </div>

      {/* Tableau */}
      {loading ? (
        <div style={{ textAlign: "center", color: "#475569", padding: 40 }}>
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
                {["#", "Nom", "Email", "Rôle", "Région", "Actions"].map((h) => (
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
              {usersFiltres.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    style={{
                      padding: 36,
                      textAlign: "center",
                      color: "#475569",
                    }}
                  >
                    Aucun utilisateur trouvé
                  </td>
                </tr>
              ) : (
                usersFiltres.map((u, i) => {
                  const isMe = String(u.iduser) === String(idMe);
                  return (
                    <tr
                      key={u.iduser}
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
                      <td style={{ padding: "11px 14px" }}>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                          }}
                        >
                          <div
                            style={{
                              width: 32,
                              height: 32,
                              borderRadius: "50%",
                              fontSize: 14,
                              flexShrink: 0,
                              background: `rgba(${ROLE_STYLE[u.role]?.color || "56,189,248"},0.15)`,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            {ROLE_STYLE[u.role]?.icon || "👤"}
                          </div>
                          <div>
                            <div
                              style={{
                                fontWeight: 600,
                                color: "#f1f5f9",
                                fontSize: 13,
                              }}
                            >
                              {u.nom}
                            </div>
                            {isMe && (
                              <span
                                style={{
                                  fontSize: 10,
                                  background: "rgba(56,189,248,0.15)",
                                  color: "#38bdf8",
                                  padding: "1px 6px",
                                  borderRadius: 20,
                                }}
                              >
                                vous
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td
                        style={{
                          padding: "11px 14px",
                          color: "#64748b",
                          fontSize: 12,
                        }}
                      >
                        {u.email}
                      </td>
                      <td style={{ padding: "11px 14px" }}>
                        <RoleBadge role={u.role} />
                      </td>
                      <td
                        style={{
                          padding: "11px 14px",
                          color: "#94a3b8",
                          fontSize: 12,
                        }}
                      >
                        {u.region || (
                          <span style={{ color: "#334155" }}>—</span>
                        )}
                      </td>
                      <td style={{ padding: "11px 14px" }}>
                        <div style={{ display: "flex", gap: 5 }}>
                          <button
                            onClick={() => setModal(u)}
                            style={{
                              background: "rgba(56,189,248,0.1)",
                              color: "#7dd3fc",
                              border: "1px solid rgba(56,189,248,0.2)",
                              padding: "5px 11px",
                              borderRadius: 6,
                              fontSize: 11,
                              fontWeight: 600,
                              cursor: "pointer",
                            }}
                          >
                            ✏️ Modifier
                          </button>
                          {!isMe && (
                            <button
                              onClick={() => supprimer(u.iduser, u.nom)}
                              style={{
                                background: "rgba(239,68,68,0.1)",
                                color: "#fca5a5",
                                border: "1px solid rgba(239,68,68,0.2)",
                                padding: "5px 9px",
                                borderRadius: 6,
                                fontSize: 11,
                                cursor: "pointer",
                              }}
                            >
                              🗑
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {modal && (
        <Modal
          utilisateur={modal === "create" ? null : modal}
          onSave={() => {
            setModal(null);
            load();
          }}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}
