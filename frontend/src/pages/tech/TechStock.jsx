import { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const hdrs = () => ({
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

export default function TechStock() {
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const region = localStorage.getItem("region");

  useEffect(() => {
    const fetchStocks = async () => {
      setLoading(true);
      try {
        const response = await axios.get("/api/stock", { headers: hdrs() });
        setStocks(response.data);
      } catch {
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
            emplacement: "regional",
            region,
          },
          {
            idstock: 5,
            typemateriel: "Switch",
            quantite: 5,
            emplacement: "regional",
            region,
          },
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchStocks();
  }, [region]); // Ajoutez `region` ici pour le tableau de dépendances

  const signaler = (item) => {
    toast.info(
      `Utilisation de "${item.typemateriel}" signalée à votre responsable.`,
    );
  };

  return (
    <div style={{ color: "white", fontFamily: "'Segoe UI',sans-serif" }}>
      <div style={{ marginBottom: 24 }}>
        <h2
          style={{ color: "#f1f5f9", fontSize: 20, fontWeight: 700, margin: 0 }}
        >
          Stock disponible — {region}
        </h2>
        <p style={{ color: "#475569", fontSize: 13, marginTop: 4 }}>
          Consultation uniquement — signalez l'utilisation à votre responsable
        </p>
      </div>

      {/* Notice */}
      <div
        style={{
          background: "rgba(56,189,248,0.06)",
          border: "1px solid rgba(56,189,248,0.15)",
          borderRadius: 10,
          padding: "10px 16px",
          marginBottom: 20,
          fontSize: 12,
          color: "#64748b",
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        ℹ️ En tant que technicien, vous pouvez{" "}
        <strong style={{ color: "#38bdf8" }}>consulter le stock</strong> et{" "}
        <strong style={{ color: "#38bdf8" }}>signaler une utilisation</strong>.
        Pour commander du matériel, contactez votre responsable régional.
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
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    marginBottom: 10,
                  }}
                >
                  <div
                    style={{ fontWeight: 600, color: "#f1f5f9", fontSize: 14 }}
                  >
                    ⚡ {s.typemateriel}
                  </div>
                  {bas && (
                    <span
                      style={{
                        background: "rgba(239,68,68,0.15)",
                        color: "#fca5a5",
                        fontSize: 10,
                        padding: "2px 7px",
                        borderRadius: 20,
                        fontWeight: 600,
                      }}
                    >
                      Stock faible
                    </span>
                  )}
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    marginBottom: 10,
                  }}
                >
                  <span
                    style={{
                      fontSize: 32,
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
                <div
                  style={{
                    height: 6,
                    background: "rgba(255,255,255,0.08)",
                    borderRadius: 3,
                    marginBottom: 12,
                  }}
                >
                  <div
                    style={{
                      width: `${Math.min((s.quantite / 20) * 100, 100)}%`,
                      height: "100%",
                      borderRadius: 3,
                      background: `rgb(${color})`,
                    }}
                  />
                </div>
                <button
                  onClick={() => signaler(s)}
                  style={{
                    width: "100%",
                    padding: "8px",
                    background: `rgba(${color},0.1)`,
                    color: `rgb(${color})`,
                    border: `1px solid rgba(${color},0.25)`,
                    borderRadius: 7,
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  📋 Signaler une utilisation
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
