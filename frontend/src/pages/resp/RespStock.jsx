import { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const hdrs = () => ({
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

export default function RespStock() {
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const region = localStorage.getItem("region");

  useEffect(() => {
    const loadStocks = async () => {
      setLoading(true); // Indique que le chargement a commencé
      try {
        const response = await axios.get("/api/stock", { headers: hdrs() });
        // Filtrer les stocks selon la région ou l'emplacement
        setStocks(
          response.data.filter(
            (s) => s.region === region || s.emplacement === "central",
          ),
        );
      } catch {
        // Données par défaut si l'API échoue
        setStocks([
          {
            idstock: 1,
            typemateriel: "Groupe électrogène",
            quantite: 3,
            emplacement: "regional",
            region,
          },
          {
            idstock: 2,
            typemateriel: "Batterie",
            quantite: 12,
            emplacement: "regional",
            region,
          },
          {
            idstock: 3,
            typemateriel: "Onduleur UPS",
            quantite: 2,
            emplacement: "regional",
            region,
          },
          {
            idstock: 4,
            typemateriel: "Câble réseau",
            quantite: 50,
            emplacement: "central",
            region: null,
          },
        ]);
      } finally {
        setLoading(false); // Indique que le chargement est terminé
      }
    };

    loadStocks(); // Appelle la fonction pour charger les stocks
  }, [region]); // Ajoute `region` comme dépendance

  const demanderReappro = (item) => {
    toast.info(
      `Demande de réapprovisionnement envoyée pour "${item.typemateriel}" !`,
    );
  };

  return (
    <div style={{ color: "white", fontFamily: "'Segoe UI',sans-serif" }}>
      <div style={{ marginBottom: 24 }}>
        <h2
          style={{ color: "#f1f5f9", fontSize: 20, fontWeight: 700, margin: 0 }}
        >
          Stock régional — {region}
        </h2>
        <p style={{ color: "#475569", fontSize: 13, marginTop: 4 }}>
          Matériel disponible dans votre région
        </p>
      </div>

      {loading ? (
        <div style={{ color: "#475569", textAlign: "center", padding: 40 }}>
          Chargement...
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2,1fr)",
            gap: 12,
          }}
        >
          {stocks.map((s) => {
            const bas = s.quantite < 5;
            const color = bas
              ? "239,68,68"
              : s.quantite < 10
                ? "249,115,22"
                : "34,197,94";
            return (
              <div
                key={s.idstock}
                style={{
                  background: `rgba(${color},0.06)`,
                  border: `1px solid rgba(${color},0.2)`,
                  borderRadius: 12,
                  padding: "16px 20px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <div
                    style={{
                      fontWeight: 600,
                      color: "#f1f5f9",
                      fontSize: 14,
                      marginBottom: 6,
                    }}
                  >
                    {s.typemateriel}
                  </div>
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 8 }}
                  >
                    <span
                      style={{
                        fontSize: 28,
                        fontWeight: 800,
                        color: `rgb(${color})`,
                      }}
                    >
                      {s.quantite}
                    </span>
                    <span style={{ color: "#64748b", fontSize: 12 }}>
                      unités disponibles
                    </span>
                  </div>
                  {bas && (
                    <div
                      style={{
                        marginTop: 6,
                        fontSize: 11,
                        color: "#fca5a5",
                        display: "flex",
                        alignItems: "center",
                        gap: 4,
                      }}
                    >
                      ⚠️ Stock faible — réapprovisionnement recommandé
                    </div>
                  )}
                </div>
                {bas && (
                  <button
                    onClick={() => demanderReappro(s)}
                    style={{
                      background: "rgba(239,68,68,0.12)",
                      color: "#fca5a5",
                      border: "1px solid rgba(239,68,68,0.25)",
                      padding: "8px 14px",
                      borderRadius: 8,
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    📦 Demander
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
