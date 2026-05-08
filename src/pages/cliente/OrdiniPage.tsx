import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { clienteService } from "../../services/api";
import type { Ordine } from "../../types";

// Mappa ogni stato a un colore e un'etichetta leggibile
const infoStato: Record<string, { colore: string; etichetta: string; emoji: string }> = {
  IN_ATTESA:       { colore: "#f59e0b", etichetta: "In attesa",       emoji: "⏳" },
  CONFERMATO:      { colore: "#3b82f6", etichetta: "Confermato",       emoji: "✅" },
  IN_PREPARAZIONE: { colore: "#8b5cf6", etichetta: "In preparazione",  emoji: "👨‍🍳" },
  PRONTO:          { colore: "#2d5016", etichetta: "Pronto",           emoji: "🟢" },
  IN_CONSEGNA:     { colore: "#e8651a", etichetta: "In consegna",      emoji: "🛵" },
  CONSEGNATO:      { colore: "#10b981", etichetta: "Consegnato",       emoji: "🎉" },
  ANNULLATO:       { colore: "#ef4444", etichetta: "Annullato",        emoji: "❌" },
};

export default function OrdiniPage() {
  const [ordini, setOrdini] = useState<Ordine[]>([]);
  const [caricamento, setCaricamento] = useState(true);

  // Carichiamo lo storico ordini del cliente al montaggio
  useEffect(() => {
    clienteService
      .getOrdini()
      .then((res) => setOrdini(res.data))
      .finally(() => setCaricamento(false));
  }, []);

  if (caricamento) {
    return (
      <div
        style={{
          minHeight: "60vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#e8651a",
          fontSize: "18px",
        }}
      >
        Caricamento ordini...
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "800px", margin: "0 auto", padding: "32px 16px" }}>
      {/* Intestazione */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "28px",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <h1 style={{ fontSize: "28px", fontWeight: "bold", color: "#e8651a" }}>
          📦 I miei ordini
        </h1>
        <Link
          to="/cliente"
          style={{
            fontSize: "14px",
            color: "#e8651a",
            textDecoration: "none",
          }}
        >
          ← Torna ai ristoranti
        </Link>
      </div>

      {/* Nessun ordine */}
      {ordini.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: "48px 24px",
            borderRadius: "16px",
            backgroundColor: "#2c2c2c",
          }}
        >
          <p style={{ fontSize: "40px", marginBottom: "12px" }}>🍽️</p>
          <p style={{ color: "#f5e6d3", opacity: 0.7 }}>
            Non hai ancora effettuato ordini.{" "}
            <Link to="/cliente" style={{ color: "#e8651a" }}>
              Ordina ora!
            </Link>
          </p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {ordini.map((ordine) => {
            const info = infoStato[ordine.stato] ?? { colore: "#888", etichetta: ordine.stato, emoji: "?" };

            return (
              <div
                key={ordine.id}
                style={{
                  padding: "20px",
                  borderRadius: "16px",
                  backgroundColor: "#2c2c2c",
                  border: "1px solid #3a3a3a",
                }}
              >
                {/* Riga superiore: numero ordine + stato */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "12px",
                    flexWrap: "wrap",
                    gap: "8px",
                  }}
                >
                  <div>
                    <span style={{ fontWeight: "bold", color: "#e8651a" }}>
                      Ordine #{ordine.id}
                    </span>
                    <span
                      style={{
                        marginLeft: "12px",
                        fontSize: "13px",
                        color: "#f5e6d3",
                        opacity: 0.55,
                      }}
                    >
                      {new Date(ordine.createdAt).toLocaleDateString("it-IT", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>

                  {/* Badge stato */}
                  <span
                    style={{
                      fontSize: "13px",
                      padding: "4px 12px",
                      borderRadius: "20px",
                      backgroundColor: info.colore + "25",
                      color: info.colore,
                      fontWeight: "600",
                    }}
                  >
                    {info.emoji} {info.etichetta}
                  </span>
                </div>

                {/* Ristorante */}
                <p style={{ fontSize: "14px", color: "#f5e6d3", marginBottom: "8px" }}>
                  🍽️ <strong>{ordine.ristorante.nome}</strong>
                </p>

                {/* Piatti ordinati */}
                <p style={{ fontSize: "13px", color: "#f5e6d3", opacity: 0.65, marginBottom: "12px" }}>
                  {ordine.ordinePiatti.map((op, i) => (
                    <span key={op.id}>
                      {op.piatto.nome} ×{op.quantita}
                      {i < ordine.ordinePiatti.length - 1 ? ", " : ""}
                    </span>
                  ))}
                </p>

                {/* Indirizzo e totale */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "8px",
                  }}
                >
                  <span style={{ fontSize: "13px", color: "#f5e6d3", opacity: 0.5 }}>
                    📍 {ordine.indirizzoConsegna}
                  </span>
                  <span style={{ fontWeight: "bold", color: "#e8651a", fontSize: "16px" }}>
                    €{ordine.totale.toFixed(2)}
                  </span>
                </div>

                {/* Fattorino assegnato (se presente) */}
                {ordine.fattorino && (
                  <p style={{ fontSize: "12px", color: "#f5e6d3", opacity: 0.5, marginTop: "8px" }}>
                    🛵 Fattorino: {ordine.fattorino.nome}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
