import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { clienteService } from "../../services/api";
import type { Piatto, ElementoCarrello } from "../../types";

export default function MenuPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [piatti, setPiatti] = useState<Piatto[]>([]);
  const [carrello, setCarrello] = useState<ElementoCarrello[]>([]);
  const [indirizzoConsegna, setIndirizzoConsegna] = useState("");
  const [caricamento, setCaricamento] = useState(true);
  const [invioOrdine, setInvioOrdine] = useState(false);
  const [errore, setErrore] = useState("");
  const [successo, setSuccesso] = useState(false);

  // Carichiamo il menu del ristorante selezionato
  useEffect(() => {
    clienteService
      .getMenu(parseInt(id!))
      .then((res) => setPiatti(res.data))
      .catch(() => setErrore("Impossibile caricare il menu."))
      .finally(() => setCaricamento(false));
  }, [id]);

  // Aggiunge un piatto al carrello, o incrementa la quantità se già presente
  const aggiungiAlCarrello = (piatto: Piatto) => {
    setCarrello((prev) => {
      const esistente = prev.find((e) => e.piatto.id === piatto.id);
      if (esistente) {
        return prev.map((e) =>
          e.piatto.id === piatto.id ? { ...e, quantita: e.quantita + 1 } : e
        );
      }
      return [...prev, { piatto, quantita: 1 }];
    });
  };

  // Rimuove una unità dal carrello (se arriva a 0, rimuove il piatto)
  const rimuoviDalCarrello = (piattoId: number) => {
    setCarrello((prev) => {
      const elemento = prev.find((e) => e.piatto.id === piattoId);
      if (!elemento) return prev;
      if (elemento.quantita === 1) return prev.filter((e) => e.piatto.id !== piattoId);
      return prev.map((e) =>
        e.piatto.id === piattoId ? { ...e, quantita: e.quantita - 1 } : e
      );
    });
  };

  // Quantità di un piatto nel carrello (0 se non presente)
  const quantitaInCarrello = (piattoId: number) =>
    carrello.find((e) => e.piatto.id === piattoId)?.quantita ?? 0;

  // Totale del carrello calcolato lato frontend
  const totale = carrello.reduce((sum, e) => sum + e.piatto.prezzo * e.quantita, 0);

  // Invia l'ordine al backend
  const inviaOrdine = async () => {
    if (!indirizzoConsegna.trim()) {
      setErrore("Inserisci l'indirizzo di consegna.");
      return;
    }
    if (carrello.length === 0) {
      setErrore("Aggiungi almeno un piatto al carrello.");
      return;
    }

    setErrore("");
    setInvioOrdine(true);

    try {
      await clienteService.creaOrdine({
        ristoranteId: parseInt(id!),
        indirizzoConsegna,
        piatti: carrello.map((e) => ({ piattoId: e.piatto.id, quantita: e.quantita })),
      });

      setSuccesso(true);
      setCarrello([]);
      // Dopo 2 secondi reindirizza agli ordini
      setTimeout(() => navigate("/cliente/ordini"), 2000);
    } catch {
      setErrore("Errore durante l'invio dell'ordine. Riprova.");
    } finally {
      setInvioOrdine(false);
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
        Caricamento menu...
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "32px 16px" }}>
      {/* Bottone torna indietro */}
      <button
        onClick={() => navigate("/cliente")}
        style={{
          background: "none",
          border: "none",
          color: "#e8651a",
          cursor: "pointer",
          fontSize: "15px",
          marginBottom: "24px",
          padding: 0,
        }}
      >
        ← Torna ai ristoranti
      </button>

      {/* Messaggio di successo */}
      {successo && (
        <div
          style={{
            marginBottom: "20px",
            padding: "16px",
            borderRadius: "12px",
            backgroundColor: "#1a3d1a",
            color: "#4caf50",
            fontWeight: "bold",
            textAlign: "center",
          }}
        >
          ✅ Ordine inviato con successo! Stai per essere reindirizzato...
        </div>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr",
          gap: "32px",
        }}
      >
        {/* Layout a due colonne su schermi larghi */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr min(340px, 100%)", gap: "32px", alignItems: "start" }}>

          {/* ---- LISTA PIATTI ---- */}
          <div>
            <h1 style={{ fontSize: "28px", fontWeight: "bold", color: "#e8651a", marginBottom: "20px" }}>
              🍽️ Menu
            </h1>

            {/* Errore */}
            {errore && (
              <div
                style={{
                  marginBottom: "16px",
                  padding: "12px",
                  borderRadius: "10px",
                  backgroundColor: "#3d1a1a",
                  color: "#ff6b6b",
                  fontSize: "14px",
                }}
              >
                {errore}
              </div>
            )}

            {piatti.length === 0 ? (
              <p style={{ color: "#f5e6d3", opacity: 0.6 }}>
                Nessun piatto disponibile in questo ristorante.
              </p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {piatti.map((piatto) => {
                  const qta = quantitaInCarrello(piatto.id);
                  return (
                    <div
                      key={piatto.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "16px",
                        padding: "16px",
                        borderRadius: "14px",
                        backgroundColor: "#2c2c2c",
                        border: "1px solid #3a3a3a",
                      }}
                    >
                      {/* Dettagli piatto */}
                      <div style={{ flex: 1 }}>
                        <h3 style={{ fontWeight: "bold", color: "#f5e6d3", marginBottom: "4px" }}>
                          {piatto.nome}
                        </h3>
                        {piatto.descrizione && (
                          <p style={{ fontSize: "13px", color: "#f5e6d3", opacity: 0.6, marginBottom: "6px" }}>
                            {piatto.descrizione}
                          </p>
                        )}
                        <p style={{ fontWeight: "bold", color: "#e8651a" }}>
                          €{piatto.prezzo.toFixed(2)}
                        </p>
                      </div>

                      {/* Controlli +/- quantità */}
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <button
                          onClick={() => rimuoviDalCarrello(piatto.id)}
                          disabled={qta === 0}
                          style={{
                            width: "32px",
                            height: "32px",
                            borderRadius: "50%",
                            border: "none",
                            backgroundColor: qta > 0 ? "#e8651a" : "#444",
                            color: "white",
                            fontWeight: "bold",
                            fontSize: "18px",
                            cursor: qta > 0 ? "pointer" : "default",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          −
                        </button>

                        <span style={{ width: "24px", textAlign: "center", fontWeight: "bold", color: "#f5e6d3" }}>
                          {qta}
                        </span>

                        <button
                          onClick={() => aggiungiAlCarrello(piatto)}
                          style={{
                            width: "32px",
                            height: "32px",
                            borderRadius: "50%",
                            border: "none",
                            backgroundColor: "#e8651a",
                            color: "white",
                            fontWeight: "bold",
                            fontSize: "18px",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* ---- CARRELLO ---- */}
          <div
            style={{
              backgroundColor: "#2c2c2c",
              border: "1px solid #3a3a3a",
              borderRadius: "16px",
              padding: "24px",
              position: "sticky",
              top: "80px",
            }}
          >
            <h2 style={{ fontSize: "20px", fontWeight: "bold", color: "#e8651a", marginBottom: "16px" }}>
              🛒 Carrello
            </h2>

            {carrello.length === 0 ? (
              <p style={{ fontSize: "14px", color: "#f5e6d3", opacity: 0.55 }}>
                Aggiungi piatti per iniziare l'ordine.
              </p>
            ) : (
              <>
                {/* Elementi del carrello */}
                <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "16px" }}>
                  {carrello.map((e) => (
                    <div
                      key={e.piatto.id}
                      style={{ display: "flex", justifyContent: "space-between", fontSize: "14px" }}
                    >
                      <span style={{ color: "#f5e6d3" }}>
                        {e.piatto.nome} ×{e.quantita}
                      </span>
                      <span style={{ color: "#e8651a", fontWeight: "bold" }}>
                        €{(e.piatto.prezzo * e.quantita).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Totale */}
                <div
                  style={{
                    borderTop: "1px solid #3a3a3a",
                    paddingTop: "12px",
                    marginBottom: "16px",
                    display: "flex",
                    justifyContent: "space-between",
                    fontWeight: "bold",
                  }}
                >
                  <span style={{ color: "#f5e6d3" }}>Totale</span>
                  <span style={{ color: "#e8651a", fontSize: "18px" }}>€{totale.toFixed(2)}</span>
                </div>

                {/* Campo indirizzo di consegna */}
                <input
                  type="text"
                  placeholder="Indirizzo di consegna..."
                  value={indirizzoConsegna}
                  onChange={(e) => setIndirizzoConsegna(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: "10px",
                    marginBottom: "12px",
                    backgroundColor: "#1a1a1a",
                    color: "#f5e6d3",
                    border: "1px solid #444",
                    fontSize: "14px",
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                />

                {/* Bottone ordina */}
                <button
                  onClick={inviaOrdine}
                  disabled={invioOrdine}
                  style={{
                    width: "100%",
                    padding: "12px",
                    borderRadius: "10px",
                    border: "none",
                    backgroundColor: invioOrdine ? "#555" : "#e8651a",
                    color: "white",
                    fontWeight: "bold",
                    fontSize: "16px",
                    cursor: invioOrdine ? "not-allowed" : "pointer",
                  }}
                >
                  {invioOrdine ? "Invio ordine..." : "🍕 Ordina ora"}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
