import { useEffect, useState } from "react";
import { fattorinoService } from "../../services/api";

// Tipo per gli ordini disponibili al ritiro
interface OrdineDisponibile {
  id: number;
  stato: string;
  indirizzoConsegna: string;
  totale: number;
  createdAt: string;
  ristorante: { nome: string; indirizzo: string };
  cliente: { nome: string; telefono?: string };
}

// Tipo per gli ordini in consegna del fattorino
interface OrdineAssegnato extends OrdineDisponibile {
  stato: string;
}

const infoStato: Record<string, { colore: string; etichetta: string }> = {
  IN_CONSEGNA: { colore: "#e8651a", etichetta: "In consegna" },
  CONSEGNATO:  { colore: "#10b981", etichetta: "Consegnato" },
};

type Tab = "disponibili" | "miei";

export default function FattorinoPage() {
  const [tab, setTab] = useState<Tab>("disponibili");
  const [disponibili, setDisponibili] = useState<OrdineDisponibile[]>([]);
  const [miei, setMiei] = useState<OrdineAssegnato[]>([]);
  const [caricamento, setCaricamento] = useState(true);
  const [errore, setErrore] = useState("");
  const [messaggio, setMessaggio] = useState("");

  // Carichiamo ordini disponibili e ordini assegnati al fattorino
  useEffect(() => {
    Promise.all([
      fattorinoService.getOrdiniDisponibili(),
      fattorinoService.getMieiOrdini(),
    ])
      .then(([resDisp, resMiei]) => {
        setDisponibili(resDisp.data);
        setMiei(resMiei.data);
      })
      .catch(() => setErrore("Errore nel caricamento degli ordini."))
      .finally(() => setCaricamento(false));
  }, []);

  // Mostra un messaggio di successo temporaneo
  const mostraSuccesso = (testo: string) => {
    setMessaggio(testo);
    setTimeout(() => setMessaggio(""), 3000);
  };

  // Il fattorino accetta un ordine disponibile
  const accettaOrdine = async (ordineId: number) => {
    try {
      const res = await fattorinoService.accettaOrdine(ordineId);
      // Spostiamo l'ordine da "disponibili" a "miei"
      setDisponibili((prev) => prev.filter((o) => o.id !== ordineId));
      setMiei((prev) => [...prev, res.data.ordine]);
      mostraSuccesso(`Ordine #${ordineId} accettato! Vai a ritirarlo.`);
    } catch {
      setErrore("Impossibile accettare l'ordine. È già stato preso.");
    }
  };

  // Il fattorino segna un ordine come consegnato
  const segnaConsegnato = async (ordineId: number) => {
    try {
      await fattorinoService.aggiornaConsegna(ordineId, "CONSEGNATO");
      setMiei((prev) =>
        prev.map((o) => (o.id === ordineId ? { ...o, stato: "CONSEGNATO" } : o))
      );
      mostraSuccesso(`Ordine #${ordineId} segnato come consegnato!`);
    } catch {
      setErrore("Errore nell'aggiornamento dell'ordine.");
    }
  };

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
        Caricamento...
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "900px", margin: "0 auto", padding: "32px 16px" }}>
      <h1 style={{ fontSize: "28px", fontWeight: "bold", color: "#e8651a", marginBottom: "24px" }}>
        🛵 Pannello Fattorino
      </h1>

      {/* Messaggi feedback */}
      {errore && (
        <div style={{ marginBottom: "16px", padding: "12px", borderRadius: "10px", backgroundColor: "#3d1a1a", color: "#ff6b6b" }}>
          {errore}
        </div>
      )}
      {messaggio && (
        <div style={{ marginBottom: "16px", padding: "12px", borderRadius: "10px", backgroundColor: "#1a3d1a", color: "#4caf50" }}>
          ✅ {messaggio}
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "28px" }}>
        <button
          onClick={() => setTab("disponibili")}
          style={{
            padding: "10px 20px",
            borderRadius: "10px",
            border: "none",
            fontWeight: "600",
            cursor: "pointer",
            backgroundColor: tab === "disponibili" ? "#e8651a" : "#2c2c2c",
            color: tab === "disponibili" ? "white" : "#f5e6d3",
          }}
        >
          📦 Da ritirare ({disponibili.length})
        </button>
        <button
          onClick={() => setTab("miei")}
          style={{
            padding: "10px 20px",
            borderRadius: "10px",
            border: "none",
            fontWeight: "600",
            cursor: "pointer",
            backgroundColor: tab === "miei" ? "#e8651a" : "#2c2c2c",
            color: tab === "miei" ? "white" : "#f5e6d3",
          }}
        >
          🛵 Le mie consegne ({miei.filter((o) => o.stato === "IN_CONSEGNA").length} attive)
        </button>
      </div>

      {/* ============ ORDINI DISPONIBILI ============ */}
      {tab === "disponibili" && (
        <div>
          {disponibili.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "48px",
                borderRadius: "14px",
                backgroundColor: "#2c2c2c",
              }}
            >
              <p style={{ fontSize: "36px", marginBottom: "12px" }}>🟢</p>
              <p style={{ color: "#f5e6d3", opacity: 0.7 }}>
                Nessun ordine disponibile al momento. Ricontrolla tra poco!
              </p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              {disponibili.map((ordine) => (
                <div
                  key={ordine.id}
                  style={{
                    padding: "18px",
                    borderRadius: "14px",
                    backgroundColor: "#2c2c2c",
                    border: "1px solid #3a3a3a",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "8px" }}>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontWeight: "bold", color: "#e8651a", marginBottom: "6px" }}>
                        Ordine #{ordine.id}
                      </p>
                      <p style={{ fontSize: "14px", color: "#f5e6d3", marginBottom: "4px" }}>
                        🏠 <strong>Ritiro:</strong> {ordine.ristorante.nome} · {ordine.ristorante.indirizzo}
                      </p>
                      <p style={{ fontSize: "14px", color: "#f5e6d3", marginBottom: "4px" }}>
                        📍 <strong>Consegna:</strong> {ordine.indirizzoConsegna}
                      </p>
                      <p style={{ fontSize: "13px", color: "#f5e6d3", opacity: 0.6, marginBottom: "4px" }}>
                        👤 Cliente: {ordine.cliente.nome}
                        {ordine.cliente.telefono && ` · 📞 ${ordine.cliente.telefono}`}
                      </p>
                      <p style={{ fontWeight: "bold", color: "#e8651a" }}>
                        €{ordine.totale.toFixed(2)}
                      </p>
                    </div>

                    {/* Bottone accetta */}
                    <button
                      onClick={() => accettaOrdine(ordine.id)}
                      style={{
                        padding: "10px 20px",
                        borderRadius: "10px",
                        border: "none",
                        backgroundColor: "#2d5016",
                        color: "#f5e6d3",
                        fontWeight: "bold",
                        cursor: "pointer",
                        fontSize: "14px",
                        whiteSpace: "nowrap",
                      }}
                    >
                      ✅ Accetta
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ============ LE MIE CONSEGNE ============ */}
      {tab === "miei" && (
        <div>
          {miei.length === 0 ? (
            <p style={{ color: "#f5e6d3", opacity: 0.6 }}>
              Non hai ancora accettato nessun ordine.
            </p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              {miei.map((ordine) => {
                const info = infoStato[ordine.stato] ?? { colore: "#888", etichetta: ordine.stato };
                const isInConsegna = ordine.stato === "IN_CONSEGNA";

                return (
                  <div
                    key={ordine.id}
                    style={{
                      padding: "18px",
                      borderRadius: "14px",
                      backgroundColor: "#2c2c2c",
                      border: `1px solid ${isInConsegna ? "#e8651a55" : "#3a3a3a"}`,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "8px", marginBottom: "10px" }}>
                      <span style={{ fontWeight: "bold", color: "#e8651a" }}>Ordine #{ordine.id}</span>
                      <span
                        style={{
                          fontSize: "13px",
                          padding: "3px 10px",
                          borderRadius: "20px",
                          backgroundColor: info.colore + "25",
                          color: info.colore,
                          fontWeight: "600",
                        }}
                      >
                        {info.etichetta}
                      </span>
                    </div>

                    <p style={{ fontSize: "14px", color: "#f5e6d3", marginBottom: "4px" }}>
                      🏠 Ritiro: {ordine.ristorante.nome}
                    </p>
                    <p style={{ fontSize: "14px", color: "#f5e6d3", marginBottom: "4px" }}>
                      📍 Consegna: {ordine.indirizzoConsegna}
                    </p>
                    <p style={{ fontSize: "13px", color: "#f5e6d3", opacity: 0.6, marginBottom: "8px" }}>
                      👤 {ordine.cliente.nome}
                      {ordine.cliente.telefono && ` · 📞 ${ordine.cliente.telefono}`}
                    </p>

                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
                      <span style={{ fontWeight: "bold", color: "#e8651a" }}>
                        €{ordine.totale.toFixed(2)}
                      </span>

                      {/* Bottone segna come consegnato */}
                      {isInConsegna && (
                        <button
                          onClick={() => segnaConsegnato(ordine.id)}
                          style={{
                            padding: "8px 18px",
                            borderRadius: "8px",
                            border: "none",
                            backgroundColor: "#10b981",
                            color: "white",
                            fontWeight: "bold",
                            cursor: "pointer",
                            fontSize: "13px",
                          }}
                        >
                          🎉 Segna come consegnato
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
