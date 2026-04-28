import { useState } from "react";
import { toast } from "react-toastify";

const REGIONS_DEFAUT = [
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
  "Sidi Bouzid",
  "Siliana",
  "Zaghouan",
  "Béja",
];
const EQUIP_TYPES = [
  "Groupe électrogène",
  "Onduleur UPS",
  "Batterie",
  "Transformateur",
  "Climatiseur industriel",
  "Câblage réseau",
  "Routeur",
  "Switch",
];

export default function AdminConfig() {
  const [seuils, setSeuils] = useState({
    tauxOccupation: 90,
    niveauCarburant: 20,
    tempsReponse: 30,
  });
  const [regions, setRegions] = useState(REGIONS_DEFAUT);
  const [equips, setEquips] = useState(EQUIP_TYPES);
  const [newRegion, setNewRegion] = useState("");
  const [newEquip, setNewEquip] = useState("");

  const inp = {
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: 8,
    color: "white",
    padding: "9px 12px",
    fontSize: 13,
    outline: "none",
    boxSizing: "border-box",
  };

  const saveSeuils = () => toast.success("✓ Seuils sauvegardés !");

  const addRegion = () => {
    if (!newRegion.trim()) return;
    if (regions.includes(newRegion.trim())) {
      toast.error("Région déjà existante");
      return;
    }
    setRegions([...regions, newRegion.trim()]);
    setNewRegion("");
    toast.success(`Région "${newRegion.trim()}" ajoutée`);
  };

  return (
    <div style={{ color: "white", fontFamily: "'Segoe UI',sans-serif" }}>
      <div style={{ marginBottom: 24 }}>
        <h2
          style={{ color: "#f1f5f9", fontSize: 20, fontWeight: 700, margin: 0 }}
        >
          Configuration système
        </h2>
        <p style={{ color: "#475569", fontSize: 13, marginTop: 4 }}>
          Seuils d'alerte, régions, types d'équipements
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 16,
          marginBottom: 16,
        }}
      >
        {/* Seuils */}
        <div
          style={{
            background: "rgba(15,23,42,0.7)",
            border: "1px solid rgba(250,204,21,0.15)",
            borderRadius: 14,
            padding: 22,
          }}
        >
          <h3
            style={{
              color: "#94a3b8",
              fontSize: 12,
              fontWeight: 600,
              letterSpacing: 0.5,
              marginBottom: 18,
            }}
          >
            ⚙ SEUILS D'ALERTE AUTOMATIQUE
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            {[
              ["tauxOccupation", "Taux d'occupation critique (%)", "%", 1, 100],
              ["niveauCarburant", "Niveau carburant bas (%)", "%", 1, 100],
              ["tempsReponse", "Délai réponse alerte (min)", "min", 1, 120],
            ].map(([key, label, unit, min, max]) => (
              <div key={key}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: 8,
                  }}
                >
                  <label
                    style={{ color: "#94a3b8", fontSize: 12, fontWeight: 500 }}
                  >
                    {label}
                  </label>
                  <span
                    style={{
                      background: "rgba(250,204,21,0.12)",
                      color: "#facc15",
                      fontSize: 13,
                      fontWeight: 700,
                      padding: "2px 10px",
                      borderRadius: 6,
                    }}
                  >
                    {seuils[key]} {unit}
                  </span>
                </div>
                <input
                  type="range"
                  min={min}
                  max={max}
                  value={seuils[key]}
                  onChange={(e) =>
                    setSeuils({ ...seuils, [key]: Number(e.target.value) })
                  }
                  style={{ width: "100%", accentColor: "#facc15" }}
                />
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 10,
                    color: "#334155",
                    marginTop: 2,
                  }}
                >
                  <span>
                    {min}
                    {unit}
                  </span>
                  <span>
                    {max}
                    {unit}
                  </span>
                </div>
              </div>
            ))}
          </div>
          <button
            onClick={saveSeuils}
            style={{
              marginTop: 20,
              width: "100%",
              padding: "10px",
              background: "linear-gradient(135deg,#d97706,#f59e0b)",
              color: "white",
              border: "none",
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            💾 Sauvegarder les seuils
          </button>
        </div>

        {/* Régions */}
        <div
          style={{
            background: "rgba(15,23,42,0.7)",
            border: "1px solid rgba(34,197,94,0.15)",
            borderRadius: 14,
            padding: 22,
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
            🗺 RÉGIONS ({regions.length})
          </h3>
          <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
            <input
              value={newRegion}
              onChange={(e) => setNewRegion(e.target.value)}
              placeholder="Nouvelle région..."
              style={{ ...inp, flex: 1 }}
              onKeyDown={(e) => e.key === "Enter" && addRegion()}
            />
            <button
              onClick={addRegion}
              style={{
                background: "rgba(34,197,94,0.15)",
                color: "#86efac",
                border: "1px solid rgba(34,197,94,0.25)",
                padding: "9px 14px",
                borderRadius: 8,
                cursor: "pointer",
                fontSize: 14,
                fontWeight: 700,
              }}
            >
              +
            </button>
          </div>
          <div
            style={{
              maxHeight: 240,
              overflowY: "auto",
              display: "flex",
              flexWrap: "wrap",
              gap: 6,
            }}
          >
            {regions.map((r) => (
              <div
                key={r}
                style={{
                  background: "rgba(34,197,94,0.08)",
                  border: "1px solid rgba(34,197,94,0.18)",
                  borderRadius: 20,
                  padding: "4px 10px",
                  fontSize: 12,
                  color: "#86efac",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                📍 {r}
                <button
                  onClick={() => setRegions(regions.filter((x) => x !== r))}
                  style={{
                    background: "none",
                    border: "none",
                    color: "rgba(34,197,94,0.5)",
                    cursor: "pointer",
                    fontSize: 13,
                    padding: 0,
                    lineHeight: 1,
                  }}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Équipements */}
      <div
        style={{
          background: "rgba(15,23,42,0.7)",
          border: "1px solid rgba(168,85,247,0.15)",
          borderRadius: 14,
          padding: 22,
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
          ⚡ TYPES D'ÉQUIPEMENTS ({equips.length})
        </h3>
        <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
          <input
            value={newEquip}
            onChange={(e) => setNewEquip(e.target.value)}
            placeholder="Nouveau type d'équipement..."
            style={{ ...inp, flex: 1 }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && newEquip.trim()) {
                setEquips([...equips, newEquip.trim()]);
                setNewEquip("");
                toast.success("Équipement ajouté");
              }
            }}
          />
          <button
            onClick={() => {
              if (newEquip.trim()) {
                setEquips([...equips, newEquip.trim()]);
                setNewEquip("");
                toast.success("Équipement ajouté");
              }
            }}
            style={{
              background: "rgba(168,85,247,0.15)",
              color: "#c084fc",
              border: "1px solid rgba(168,85,247,0.25)",
              padding: "9px 14px",
              borderRadius: 8,
              cursor: "pointer",
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            + Ajouter
          </button>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {equips.map((e) => (
            <div
              key={e}
              style={{
                background: "rgba(168,85,247,0.08)",
                border: "1px solid rgba(168,85,247,0.18)",
                borderRadius: 8,
                padding: "6px 12px",
                fontSize: 12,
                color: "#c084fc",
                display: "flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              ⚡ {e}
              <button
                onClick={() => setEquips(equips.filter((x) => x !== e))}
                style={{
                  background: "none",
                  border: "none",
                  color: "rgba(168,85,247,0.5)",
                  cursor: "pointer",
                  fontSize: 13,
                  padding: 0,
                }}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
