import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";

const hdrs = () => ({
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

const ETAT_STYLE = {
  OPERATIONNEL: {
    bg: "rgba(34,197,94,0.12)",
    border: "rgba(34,197,94,0.3)",
    color: "#86efac",
  },
  EN_PANNE: {
    bg: "rgba(239,68,68,0.12)",
    border: "rgba(239,68,68,0.3)",
    color: "#fca5a5",
  },
  EN_MAINTENANCE: {
    bg: "rgba(249,115,22,0.12)",
    border: "rgba(249,115,22,0.3)",
    color: "#fed7aa",
  },
};

function Badge({ etat }) {
  const s = ETAT_STYLE[etat] || ETAT_STYLE.EN_MAINTENANCE;
  return (
    <span
      style={{
        background: s.bg,
        border: `1px solid ${s.border}`,
        color: s.color,
        padding: "3px 10px",
        borderRadius: 20,
        fontSize: 11,
        fontWeight: 600,
        letterSpacing: 0.3,
      }}
    >
      {etat.replace("EN_", "")}
    </span>
  );
}

function TauxBar({ taux }) {
  const t = Number(taux) || 0;
  const color = t > 90 ? "#ef4444" : t > 80 ? "#f97316" : "#22c55e";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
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
            width: `${Math.min(t, 100)}%`,
            height: "100%",
            borderRadius: 3,
            background: color,
            transition: "width .4s",
          }}
        />
      </div>
      <span
        style={{
          color: "#94a3b8",
          fontSize: 12,
          minWidth: 34,
          textAlign: "right",
        }}
      >
        {t.toFixed(0)}%
      </span>
    </div>
  );
}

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

export default function Sites() {
  const [sites, setSites] = useState([]);
  const [filtre, setFiltre] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editSite, setEditSite] = useState(null); // site en cours d'édition
  const [form, setForm] = useState({
    nom: "",
    region: "",
    latitude: "",
    longitude: "",
    superficieTotale: "",
  });
  const [loading, setLoading] = useState(true);

  const role = localStorage.getItem("role");
  const region = localStorage.getItem("region");
  const navigate = useNavigate();

  // ── Droits ─────────────────────────────────────────────────────────────
  const canAdd = role === "ADMIN" || role === "RESPONSABLE_REGIONAL";
  const canDelete = role === "ADMIN";
  const canEdit = role === "ADMIN" || role === "RESPONSABLE_REGIONAL";

  // APRÈS
  const load = useCallback(() => {
    axios
      .get("/api/sites", { headers: hdrs() })
      .then((r) => {
        let data = r.data;
        // Responsable → seulement sa région
        if (role === "RESPONSABLE_REGIONAL" && region) {
          data = data.filter((s) => s.region === region);
        }
        // Technicien → seulement sa région
        if (role === "TECHNICIEN" && region) {
          data = data.filter((s) => s.region === region);
        }
        setSites(data);
      })
      .catch(() => toast.error("Erreur chargement sites"))
      .finally(() => setLoading(false));
  }, [role, region]); // ← dépendances : role et region

  useEffect(() => {
    load();
  }, [load]); // ← ajouter load aux dépendances

  const openAdd = () => {
    setEditSite(null);
    setForm({
      nom: "",
      region: role === "RESPONSABLE_REGIONAL" ? region : "",
      latitude: "",
      longitude: "",
      superficieTotale: "",
    });
    setShowForm(true);
  };

  const openEdit = (s) => {
    setEditSite(s);
    setForm({
      nom: s.nom,
      region: s.region,
      latitude: s.latitude,
      longitude: s.longitude,
      superficieTotale: s.superficietotale,
    });
    setShowForm(true);
  };

  const sauvegarder = async () => {
    if (!form.nom.trim() || !form.region.trim()) {
      toast.error("Nom et région obligatoires");
      return;
    }
    try {
      if (editSite) {
        await axios.put(`/api/sites/${editSite.idsite}`, form, {
          headers: hdrs(),
        });
        toast.success(`Site "${form.nom}" modifié !`);
      } else {
        await axios.post("/api/sites", form, { headers: hdrs() });
        toast.success(`Site "${form.nom}" ajouté !`);
      }
      setShowForm(false);
      load();
    } catch (e) {
      toast.error(e.response?.data?.error || "Erreur");
    }
  };

  const supprimer = async (id, nom) => {
    if (!confirm(`Supprimer "${nom}" ? Cette action est irréversible.`)) return;
    try {
      await axios.delete(`/api/sites/${id}`, { headers: hdrs() });
      toast.success("Site supprimé");
      load();
    } catch {
      toast.error("Erreur suppression");
    }
  };

  // Mise à jour rapide de l'état d'un site (Technicien + Responsable)
  const majEtat = async (id, etat) => {
    try {
      await axios.put(
        `/api/sites/${id}`,
        { etatSante: etat },
        { headers: hdrs() },
      );
      toast.success(`État mis à jour → ${etat}`);
      load();
    } catch {
      toast.error("Erreur mise à jour");
    }
  };

  const sitesFiltres = sites.filter(
    (s) =>
      s.nom.toLowerCase().includes(filtre.toLowerCase()) ||
      (s.region || "").toLowerCase().includes(filtre.toLowerCase()),
  );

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
      {/* En-tête */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 24,
        }}
      >
        <div>
          <h2
            style={{
              color: "#f1f5f9",
              fontSize: 22,
              fontWeight: 700,
              margin: 0,
            }}
          >
            Sites techniques
          </h2>
          <p style={{ color: "#475569", fontSize: 13, marginTop: 4 }}>
            {sites.length} sites
            {role !== "ADMIN" && region
              ? ` — région ${region}`
              : " — vue nationale"}
          </p>
        </div>
        {canAdd && (
          <button
            onClick={openAdd}
            style={{
              background:
                showForm && !editSite
                  ? "#334155"
                  : "linear-gradient(135deg,#0284c7,#0ea5e9)",
              color: "white",
              border: "none",
              padding: "10px 20px",
              borderRadius: 10,
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
              boxShadow: showForm ? "none" : "0 4px 16px rgba(2,132,199,0.35)",
            }}
          >
            {showForm && !editSite ? "✕ Fermer" : "+ Ajouter site"}
          </button>
        )}
      </div>

      {/* Formulaire ajout / édition */}
      {showForm && (
        <div
          style={{
            background: "rgba(30,41,59,0.9)",
            border: "1px solid rgba(56,189,248,0.2)",
            borderRadius: 16,
            padding: 24,
            marginBottom: 20,
            boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
          }}
        >
          <h3
            style={{
              color: "#94a3b8",
              fontSize: 13,
              fontWeight: 600,
              marginBottom: 16,
              letterSpacing: 0.5,
            }}
          >
            {editSite ? `✏️ MODIFIER — ${editSite.nom}` : "➕ NOUVEAU SITE"}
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
              ["nom", "Nom du site *"],
              ["superficieTotale", "Superficie (m²)"],
              ["latitude", "Latitude GPS"],
              ["longitude", "Longitude GPS"],
            ].map(([k, l]) => (
              <div key={k}>
                <label
                  style={{
                    color: "#64748b",
                    fontSize: 11,
                    display: "block",
                    marginBottom: 5,
                    letterSpacing: 0.4,
                  }}
                >
                  {l.toUpperCase()}
                </label>
                <input
                  value={form[k]}
                  onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                  placeholder={
                    k === "latitude"
                      ? "Ex: 36.82"
                      : k === "longitude"
                        ? "Ex: 10.17"
                        : ""
                  }
                  style={inp}
                  onFocus={(e) => (e.target.style.borderColor = "#38bdf8")}
                  onBlur={(e) =>
                    (e.target.style.borderColor = "rgba(255,255,255,0.1)")
                  }
                />
              </div>
            ))}
            <div>
              <label
                style={{
                  color: "#64748b",
                  fontSize: 11,
                  display: "block",
                  marginBottom: 5,
                  letterSpacing: 0.4,
                }}
              >
                RÉGION *
              </label>
              {role === "RESPONSABLE_REGIONAL" ? (
                // Responsable : région fixe (la sienne)
                <input
                  value={form.region}
                  disabled
                  style={{ ...inp, opacity: 0.5, cursor: "not-allowed" }}
                />
              ) : (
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
              )}
            </div>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button
              onClick={sauvegarder}
              style={{
                background: editSite
                  ? "linear-gradient(135deg,#7c3aed,#8b5cf6)"
                  : "#22c55e",
                color: "white",
                border: "none",
                padding: "9px 22px",
                borderRadius: 8,
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
                boxShadow: editSite
                  ? "0 4px 14px rgba(124,58,237,0.3)"
                  : "0 4px 14px rgba(34,197,94,0.3)",
              }}
            >
              {editSite ? "✓ Enregistrer les modifications" : "✓ Créer le site"}
            </button>
            <button
              onClick={() => setShowForm(false)}
              style={{
                background: "rgba(255,255,255,0.06)",
                color: "#94a3b8",
                border: "1px solid rgba(255,255,255,0.1)",
                padding: "9px 22px",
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

      {/* Recherche */}
      <div style={{ position: "relative", marginBottom: 16 }}>
        <span
          style={{
            position: "absolute",
            left: 12,
            top: "50%",
            transform: "translateY(-50%)",
            color: "#475569",
            fontSize: 14,
          }}
        >
          🔍
        </span>
        <input
          placeholder="Rechercher par nom ou région..."
          value={filtre}
          onChange={(e) => setFiltre(e.target.value)}
          style={{ ...inp, paddingLeft: 36, width: 320 }}
        />
      </div>

      {/* Tableau */}
      {loading ? (
        <div style={{ color: "#475569", textAlign: "center", padding: 40 }}>
          Chargement des sites...
        </div>
      ) : (
        <div
          style={{
            background: "rgba(30,41,59,0.8)",
            borderRadius: 16,
            border: "1px solid rgba(255,255,255,0.07)",
            overflow: "hidden",
          }}
        >
          <table
            style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}
          >
            <thead>
              <tr style={{ background: "rgba(15,23,42,0.8)" }}>
                {[
                  "#",
                  "Nom du site",
                  "Région",
                  "Taux occupation",
                  "Superficie",
                  "État",
                  "Actions",
                ].map((h) => (
                  <th
                    key={h}
                    style={{
                      padding: "12px 16px",
                      textAlign: "left",
                      color: "#475569",
                      fontWeight: 500,
                      fontSize: 11,
                      letterSpacing: 0.5,
                    }}
                  >
                    {h.toUpperCase()}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sitesFiltres.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    style={{
                      padding: 40,
                      textAlign: "center",
                      color: "#475569",
                    }}
                  >
                    Aucun site trouvé
                  </td>
                </tr>
              ) : (
                sitesFiltres.map((s, i) => (
                  <tr
                    key={s.idsite}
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
                        padding: "12px 16px",
                        color: "#475569",
                        fontSize: 12,
                      }}
                    >
                      {i + 1}
                    </td>
                    <td
                      style={{
                        padding: "12px 16px",
                        fontWeight: 600,
                        color: "#f1f5f9",
                      }}
                    >
                      {s.nom}
                    </td>
                    <td style={{ padding: "12px 16px", color: "#94a3b8" }}>
                      {s.region || "—"}
                    </td>
                    <td style={{ padding: "12px 16px", minWidth: 160 }}>
                      <TauxBar taux={s.tauxoccupation} />
                    </td>
                    <td style={{ padding: "12px 16px", color: "#64748b" }}>
                      {s.superficietotale || 0} m²
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <Badge etat={s.etatsante} />
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <div
                        style={{ display: "flex", gap: 5, flexWrap: "wrap" }}
                      >
                        {/* Voir détail — tous */}
                        <button
                          onClick={() => navigate(`/sites/${s.idsite}`)}
                          style={{
                            background: "rgba(2,132,199,0.15)",
                            color: "#60a5fa",
                            border: "1px solid rgba(2,132,199,0.25)",
                            padding: "5px 10px",
                            borderRadius: 6,
                            fontSize: 11,
                            fontWeight: 600,
                            cursor: "pointer",
                          }}
                        >
                          Détail →
                        </button>

                        {/* Modifier — Admin + Responsable */}
                        {canEdit && (
                          <button
                            onClick={() => openEdit(s)}
                            style={{
                              background: "rgba(124,58,237,0.15)",
                              color: "#c084fc",
                              border: "1px solid rgba(124,58,237,0.25)",
                              padding: "5px 10px",
                              borderRadius: 6,
                              fontSize: 11,
                              cursor: "pointer",
                            }}
                          >
                            ✏️
                          </button>
                        )}

                        {/* Changer état — Technicien + Responsable */}
                        {role === "TECHNICIEN" && (
                          <select
                            defaultValue=""
                            onChange={(e) => {
                              if (e.target.value)
                                majEtat(s.idsite, e.target.value);
                            }}
                            style={{
                              ...inp,
                              width: "auto",
                              padding: "4px 8px",
                              fontSize: 11,
                              cursor: "pointer",
                            }}
                          >
                            <option value="">Signaler état…</option>
                            <option value="OPERATIONNEL">
                              ✅ Opérationnel
                            </option>
                            <option value="EN_MAINTENANCE">
                              🟠 Maintenance
                            </option>
                            <option value="EN_PANNE">🔴 Panne</option>
                          </select>
                        )}

                        {/* Supprimer — Admin uniquement */}
                        {canDelete && (
                          <button
                            onClick={() => supprimer(s.idsite, s.nom)}
                            style={{
                              background: "rgba(239,68,68,0.12)",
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
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
