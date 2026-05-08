import { useEffect, useState } from "react";
import { ristoranteService } from "../../services/api";
import type { Piatto } from "../../types";

// Tipo esteso con i piatti inclusi (il backend li restituisce con include: piatti)
interface RistoranteConPiatti {
  id: number;
  nome: string;
  indirizzo: string;
  categoria: string;
  orari: string;
  attivo: boolean;
  piatti: Piatto[];
}

// Tipo per gli ordini ricevuti dal ristoratore
interface OrdineRistorante {
  id: number;
  stato: string;
  indirizzoConsegna: string;
  totale: number;
  createdAt: string;
  cliente: { nome: string; telefono?: string };
  ordinePiatti: Array<{
    id: number;
    quantita: number;
    prezzoUnitario: number;
    piatto: { nome: string };
  }>;
}

// Colori e etichette per i badge stato
const infoStato: Record<string, { colore: string; etichetta: string }> = {
  IN_ATTESA: { colore: "#f59e0b", etichetta: "In attesa" },
  CONFERMATO: { colore: "#3b82f6", etichetta: "Confermato" },
  IN_PREPARAZIONE: { colore: "#8b5cf6", etichetta: "In preparazione" },
  PRONTO: { colore: "#2d5016", etichetta: "Pronto" },
  IN_CONSEGNA: { colore: "#e8651a", etichetta: "In consegna" },
  CONSEGNATO: { colore: "#10b981", etichetta: "Consegnato" },
  ANNULLATO: { colore: "#ef4444", etichetta: "Annullato" },
};

// Stati successivi possibili per ogni stato corrente
const statiSuccessivi: Record<string, string[]> = {
  IN_ATTESA: ["CONFERMATO", "ANNULLATO"],
  CONFERMATO: ["IN_PREPARAZIONE", "ANNULLATO"],
  IN_PREPARAZIONE: ["PRONTO"],
  PRONTO: [],
  IN_CONSEGNA: [],
  CONSEGNATO: [],
  ANNULLATO: [],
};

type Tab = "ristoranti" | "ordini";

export default function RistoranteDashboard() {
  const [tab, setTab] = useState<Tab>("ristoranti");
  const [ristoranti, setRistoranti] = useState<RistoranteConPiatti[]>([]);
  const [ordini, setOrdini] = useState<OrdineRistorante[]>([]);
  const [caricamento, setCaricamento] = useState(true);

  // Ristorante selezionato per aggiungere piatti
  const [ristoranteAperto, setRistoranteAperto] = useState<number | null>(null);

  // Form nuovo ristorante
  const [formRistorante, setFormRistorante] = useState({
    nome: "",
    indirizzo: "",
    categoria: "",
    orari: "",
  });
  const [mostraFormRistorante, setMostraFormRistorante] = useState(false);
  const [invioRistorante, setInvioRistorante] = useState(false);

  // Form nuovo piatto
  const [formPiatto, setFormPiatto] = useState({
    nome: "",
    descrizione: "",
    prezzo: "",
  });
  const [invioPiatto, setInvioPiatto] = useState(false);

  // Errori e successi
  const [errore, setErrore] = useState("");
  const [messaggio, setMessaggio] = useState("");

  // Carichiamo ristoranti e ordini al montaggio
  useEffect(() => {
    Promise.all([
      ristoranteService.getMieiRistoranti(),
      ristoranteService.getOrdiniRicevuti(),
    ])
      .then(([resRist, resOrd]) => {
        setRistoranti(resRist.data);
        setOrdini(resOrd.data);
      })
      .catch(() => setErrore("Errore nel caricamento dei dati."))
      .finally(() => setCaricamento(false));
  }, []);

  // Mostra un messaggio temporaneo di successo
  const mostraSuccesso = (testo: string) => {
    setMessaggio(testo);
    setTimeout(() => setMessaggio(""), 3000);
  };

  // Crea un nuovo ristorante
  const creaRistorante = async (e: React.FormEvent) => {
    e.preventDefault();
    setInvioRistorante(true);
    setErrore("");
    try {
      const res = await ristoranteService.creaRistorante(formRistorante);
      setRistoranti((prev) => [
        ...prev,
        { ...res.data.ristorante, piatti: [] },
      ]);
      setFormRistorante({ nome: "", indirizzo: "", categoria: "", orari: "" });
      setMostraFormRistorante(false);
      mostraSuccesso("Ristorante creato con successo!");
    } catch {
      setErrore("Errore nella creazione del ristorante.");
    } finally {
      setInvioRistorante(false);
    }
  };

  // Aggiunge un piatto a un ristorante
  const aggiungiPiatto = async (e: React.FormEvent, ristoranteId: number) => {
    e.preventDefault();
    setInvioPiatto(true);
    setErrore("");
    try {
      const res = await ristoranteService.aggiungiPiatto(ristoranteId, {
        nome: formPiatto.nome,
        descrizione: formPiatto.descrizione,
        prezzo: parseFloat(formPiatto.prezzo),
      });
      // Aggiorniamo il ristorante locale con il nuovo piatto
      setRistoranti((prev) =>
        prev.map((r) =>
          r.id === ristoranteId
            ? { ...r, piatti: [...r.piatti, res.data.piatto] }
            : r,
        ),
      );
      setFormPiatto({ nome: "", descrizione: "", prezzo: "" });
      mostraSuccesso("Piatto aggiunto!");
    } catch {
      setErrore("Errore nell'aggiunta del piatto.");
    } finally {
      setInvioPiatto(false);
    }
  };

  // Aggiorna lo stato di un ordine
  const aggiornaStato = async (ordineId: number, nuovoStato: string) => {
    try {
      await ristoranteService.aggiornaStatoOrdine(ordineId, nuovoStato);
      setOrdini((prev) =>
        prev.map((o) => (o.id === ordineId ? { ...o, stato: nuovoStato } : o)),
      );
      mostraSuccesso(
        `Ordine #${ordineId} aggiornato: ${infoStato[nuovoStato]?.etichetta}`,
      );
    } catch {
      setErrore("Errore nell'aggiornamento dello stato.");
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
    <div style={{ maxWidth: "1000px", margin: "0 auto", padding: "32px 16px" }}>
      <h1
        style={{
          fontSize: "28px",
          fontWeight: "bold",
          color: "#e8651a",
          marginBottom: "24px",
        }}
      >
        🍴 Pannello Ristoratore
      </h1>

      {/* Messaggi feedback */}
      {errore && (
        <div
          style={{
            marginBottom: "16px",
            padding: "12px",
            borderRadius: "10px",
            backgroundColor: "#3d1a1a",
            color: "#ff6b6b",
          }}
        >
          {errore}
        </div>
      )}
      {messaggio && (
        <div
          style={{
            marginBottom: "16px",
            padding: "12px",
            borderRadius: "10px",
            backgroundColor: "#1a3d1a",
            color: "#4caf50",
          }}
        >
          ✅ {messaggio}
        </div>
      )}

      {/* Tabs navigazione */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "28px" }}>
        {(["ristoranti", "ordini"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              padding: "10px 20px",
              borderRadius: "10px",
              border: "none",
              fontWeight: "600",
              fontSize: "14px",
              cursor: "pointer",
              backgroundColor: tab === t ? "#e8651a" : "#2c2c2c",
              color: tab === t ? "white" : "#f5e6d3",
              textTransform: "capitalize",
            }}
          >
            {t === "ristoranti"
              ? "🏠 I miei ristoranti"
              : `📋 Ordini ricevuti (${ordini.filter((o) => !["CONSEGNATO", "ANNULLATO"].includes(o.stato)).length})`}
          </button>
        ))}
      </div>

      {/* ============ TAB RISTORANTI ============ */}
      {tab === "ristoranti" && (
        <div>
          {/* Bottone aggiungi ristorante */}
          <div style={{ marginBottom: "20px" }}>
            <button
              onClick={() => setMostraFormRistorante((v) => !v)}
              style={{
                padding: "10px 20px",
                borderRadius: "10px",
                border: "none",
                backgroundColor: "#2d5016",
                color: "#f5e6d3",
                fontWeight: "600",
                cursor: "pointer",
              }}
            >
              {mostraFormRistorante ? "✕ Annulla" : "+ Aggiungi ristorante"}
            </button>
          </div>

          {/* Form nuovo ristorante */}
          {mostraFormRistorante && (
            <form
              onSubmit={creaRistorante}
              style={{
                marginBottom: "24px",
                padding: "20px",
                borderRadius: "14px",
                backgroundColor: "#2c2c2c",
                border: "1px solid #e8651a",
                display: "grid",
                gap: "12px",
                gridTemplateColumns: "1fr 1fr",
              }}
            >
              <h3
                style={{
                  color: "#e8651a",
                  fontWeight: "bold",
                  gridColumn: "1 / -1",
                }}
              >
                Nuovo ristorante
              </h3>
              {[
                {
                  campo: "nome",
                  label: "Nome",
                  placeholder: "Es. Pizzeria Mario",
                },
                {
                  campo: "indirizzo",
                  label: "Indirizzo",
                  placeholder: "Via Roma 1, Napoli",
                },
                {
                  campo: "categoria",
                  label: "Categoria",
                  placeholder: "Es. Pizza, Burger...",
                },
                {
                  campo: "orari",
                  label: "Orari",
                  placeholder: "Es. 12:00 - 23:00",
                },
              ].map(({ campo, label, placeholder }) => (
                <div key={campo}>
                  <label
                    style={{
                      fontSize: "13px",
                      color: "#f5e6d3",
                      display: "block",
                      marginBottom: "4px",
                    }}
                  >
                    {label}
                  </label>
                  <input
                    type="text"
                    value={formRistorante[campo as keyof typeof formRistorante]}
                    onChange={(e) =>
                      setFormRistorante((f) => ({
                        ...f,
                        [campo]: e.target.value,
                      }))
                    }
                    placeholder={placeholder}
                    required
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      borderRadius: "8px",
                      backgroundColor: "#1a1a1a",
                      color: "#f5e6d3",
                      border: "1px solid #444",
                      fontSize: "14px",
                      outline: "none",
                      boxSizing: "border-box",
                    }}
                  />
                </div>
              ))}
              <button
                type="submit"
                disabled={invioRistorante}
                style={{
                  gridColumn: "1 / -1",
                  padding: "10px",
                  borderRadius: "10px",
                  border: "none",
                  backgroundColor: invioRistorante ? "#555" : "#e8651a",
                  color: "white",
                  fontWeight: "bold",
                  cursor: invioRistorante ? "not-allowed" : "pointer",
                }}
              >
                {invioRistorante ? "Salvataggio..." : "Crea ristorante"}
              </button>
            </form>
          )}

          {/* Lista ristoranti */}
          {ristoranti.length === 0 ? (
            <p style={{ color: "#f5e6d3", opacity: 0.6 }}>
              Non hai ancora creato nessun ristorante.
            </p>
          ) : (
            <div
              style={{ display: "flex", flexDirection: "column", gap: "16px" }}
            >
              {ristoranti.map((ristorante) => (
                <div
                  key={ristorante.id}
                  style={{
                    borderRadius: "14px",
                    backgroundColor: "#2c2c2c",
                    border: "1px solid #3a3a3a",
                    overflow: "hidden",
                  }}
                >
                  {/* Intestazione ristorante */}
                  <div
                    style={{
                      padding: "16px 20px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "8px",
                    }}
                  >
                    <div>
                      <h3
                        style={{
                          fontWeight: "bold",
                          color: "#e8651a",
                          fontSize: "18px",
                        }}
                      >
                        {ristorante.nome}
                      </h3>
                      <p
                        style={{
                          fontSize: "13px",
                          color: "#f5e6d3",
                          opacity: 0.6,
                        }}
                      >
                        📍 {ristorante.indirizzo} · 🕐 {ristorante.orari}
                      </p>
                    </div>
                    <button
                      onClick={() =>
                        setRistoranteAperto((prev) =>
                          prev === ristorante.id ? null : ristorante.id,
                        )
                      }
                      style={{
                        padding: "6px 14px",
                        borderRadius: "8px",
                        border: "none",
                        backgroundColor:
                          ristoranteAperto === ristorante.id
                            ? "#444"
                            : "#2d5016",
                        color: "#f5e6d3",
                        cursor: "pointer",
                        fontSize: "13px",
                      }}
                    >
                      {ristoranteAperto === ristorante.id
                        ? "✕ Chiudi"
                        : "🍽️ Gestisci menu"}
                    </button>
                  </div>

                  {/* Sezione piatti — visibile solo se il ristorante è aperto */}
                  {ristoranteAperto === ristorante.id && (
                    <div style={{ padding: "0 20px 20px" }}>
                      <hr
                        style={{
                          border: "none",
                          borderTop: "1px solid #3a3a3a",
                          marginBottom: "16px",
                        }}
                      />

                      {/* Lista piatti */}
                      <h4
                        style={{
                          color: "#f5e6d3",
                          marginBottom: "10px",
                          fontSize: "14px",
                          fontWeight: "600",
                        }}
                      >
                        Piatti ({ristorante.piatti.length})
                      </h4>
                      {ristorante.piatti.length > 0 && (
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "6px",
                            marginBottom: "16px",
                          }}
                        >
                          {ristorante.piatti.map((p) => (
                            <div
                              key={p.id}
                              style={{
                                display: "flex",
                                justifyContent: "space-between",
                                fontSize: "14px",
                                padding: "8px 12px",
                                borderRadius: "8px",
                                backgroundColor: "#1a1a1a",
                              }}
                            >
                              <span style={{ color: "#f5e6d3" }}>{p.nome}</span>
                              <span
                                style={{ color: "#e8651a", fontWeight: "bold" }}
                              >
                                €{p.prezzo.toFixed(2)}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Form aggiungi piatto */}
                      <form
                        onSubmit={(e) => aggiungiPiatto(e, ristorante.id)}
                        style={{
                          display: "grid",
                          gridTemplateColumns: "1fr 1fr auto",
                          gap: "8px",
                          alignItems: "end",
                        }}
                      >
                        <div>
                          <label
                            style={{
                              fontSize: "12px",
                              color: "#f5e6d3",
                              display: "block",
                              marginBottom: "4px",
                            }}
                          >
                            Nome piatto
                          </label>
                          <input
                            type="text"
                            value={formPiatto.nome}
                            onChange={(e) =>
                              setFormPiatto((f) => ({
                                ...f,
                                nome: e.target.value,
                              }))
                            }
                            placeholder="Es. Margherita"
                            required
                            style={{
                              width: "100%",
                              padding: "8px",
                              borderRadius: "8px",
                              backgroundColor: "#1a1a1a",
                              color: "#f5e6d3",
                              border: "1px solid #444",
                              fontSize: "13px",
                              outline: "none",
                              boxSizing: "border-box",
                            }}
                          />
                        </div>
                        <div>
                          <label
                            style={{
                              fontSize: "12px",
                              color: "#f5e6d3",
                              display: "block",
                              marginBottom: "4px",
                            }}
                          >
                            Prezzo (€)
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={formPiatto.prezzo}
                            onChange={(e) =>
                              setFormPiatto((f) => ({
                                ...f,
                                prezzo: e.target.value,
                              }))
                            }
                            placeholder="9.50"
                            required
                            style={{
                              width: "100%",
                              padding: "8px",
                              borderRadius: "8px",
                              backgroundColor: "#1a1a1a",
                              color: "#f5e6d3",
                              border: "1px solid #444",
                              fontSize: "13px",
                              outline: "none",
                              boxSizing: "border-box",
                            }}
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={invioPiatto}
                          style={{
                            padding: "8px 16px",
                            borderRadius: "8px",
                            border: "none",
                            backgroundColor: invioPiatto ? "#555" : "#e8651a",
                            color: "white",
                            fontWeight: "600",
                            cursor: invioPiatto ? "not-allowed" : "pointer",
                            whiteSpace: "nowrap",
                          }}
                        >
                          + Aggiungi
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ============ TAB ORDINI ============ */}
      {tab === "ordini" && (
        <div>
          {ordini.length === 0 ? (
            <p style={{ color: "#f5e6d3", opacity: 0.6 }}>
              Nessun ordine ricevuto.
            </p>
          ) : (
            <div
              style={{ display: "flex", flexDirection: "column", gap: "14px" }}
            >
              {ordini.map((ordine) => {
                const info = infoStato[ordine.stato] ?? {
                  colore: "#888",
                  etichetta: ordine.stato,
                };
                const prossimiStati = statiSuccessivi[ordine.stato] ?? [];

                return (
                  <div
                    key={ordine.id}
                    style={{
                      padding: "18px",
                      borderRadius: "14px",
                      backgroundColor: "#2c2c2c",
                      border: "1px solid #3a3a3a",
                    }}
                  >
                    {/* Intestazione ordine */}
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: "10px",
                        flexWrap: "wrap",
                        gap: "8px",
                      }}
                    >
                      <span style={{ fontWeight: "bold", color: "#e8651a" }}>
                        Ordine #{ordine.id}
                      </span>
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

                    {/* Cliente */}
                    <p
                      style={{
                        fontSize: "13px",
                        color: "#f5e6d3",
                        marginBottom: "6px",
                      }}
                    >
                      👤 {ordine.cliente.nome}
                      {ordine.cliente.telefono &&
                        ` · 📞 ${ordine.cliente.telefono}`}
                    </p>

                    {/* Piatti */}
                    <p
                      style={{
                        fontSize: "13px",
                        color: "#f5e6d3",
                        opacity: 0.7,
                        marginBottom: "6px",
                      }}
                    >
                      {ordine.ordinePiatti.map((op, i) => (
                        <span key={op.id}>
                          {op.piatto.nome} ×{op.quantita}
                          {i < ordine.ordinePiatti.length - 1 ? ", " : ""}
                        </span>
                      ))}
                    </p>

                    {/* Indirizzo + totale */}
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginBottom: "12px",
                        flexWrap: "wrap",
                        gap: "4px",
                      }}
                    >
                      <span
                        style={{
                          fontSize: "12px",
                          color: "#f5e6d3",
                          opacity: 0.5,
                        }}
                      >
                        📍 {ordine.indirizzoConsegna}
                      </span>
                      <span style={{ fontWeight: "bold", color: "#e8651a" }}>
                        €{ordine.totale.toFixed(2)}
                      </span>
                    </div>

                    {/* Bottoni per cambiare stato */}
                    {prossimiStati.length > 0 && (
                      <div
                        style={{
                          display: "flex",
                          gap: "8px",
                          flexWrap: "wrap",
                        }}
                      >
                        {prossimiStati.map((stato) => (
                          <button
                            key={stato}
                            onClick={() => aggiornaStato(ordine.id, stato)}
                            style={{
                              padding: "6px 14px",
                              borderRadius: "8px",
                              border: "none",
                              backgroundColor:
                                stato === "ANNULLATO" ? "#3d1a1a" : "#2d5016",
                              color:
                                stato === "ANNULLATO" ? "#ff6b6b" : "#f5e6d3",
                              cursor: "pointer",
                              fontSize: "13px",
                              fontWeight: "600",
                            }}
                          >
                            → {infoStato[stato]?.etichetta ?? stato}
                          </button>
                        ))}
                      </div>
                    )}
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
