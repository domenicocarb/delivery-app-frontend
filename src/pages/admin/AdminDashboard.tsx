import { useEffect, useState } from "react";
import { adminService } from "../../services/api";

// Tipo per le statistiche della dashboard
interface DashboardStats {
  totaleUtenti: number;
  totaleOrdini: number;
  totaleRistoranti: number;
  ordiniInCorso: number;
}

// Tipo per gli utenti nella lista admin
interface UtenteAdmin {
  id: number;
  nome: string;
  email: string;
  ruolo: string;
  telefono?: string;
  createdAt: string;
}

// Tipo per gli ordini nella lista admin
interface OrdineAdmin {
  id: number;
  stato: string;
  indirizzoConsegna: string;
  totale: number;
  createdAt: string;
  cliente: { nome: string; email: string };
  ristorante: { nome: string };
  fattorino?: { nome: string };
}

const infoStato: Record<string, { colore: string; etichetta: string }> = {
  IN_ATTESA:       { colore: "#f59e0b", etichetta: "In attesa" },
  CONFERMATO:      { colore: "#3b82f6", etichetta: "Confermato" },
  IN_PREPARAZIONE: { colore: "#8b5cf6", etichetta: "In preparazione" },
  PRONTO:          { colore: "#2d5016", etichetta: "Pronto" },
  IN_CONSEGNA:     { colore: "#e8651a", etichetta: "In consegna" },
  CONSEGNATO:      { colore: "#10b981", etichetta: "Consegnato" },
  ANNULLATO:       { colore: "#ef4444", etichetta: "Annullato" },
};

const coloriRuolo: Record<string, string> = {
  CLIENTE:     "#3b82f6",
  RISTORATORE: "#e8651a",
  FATTORINO:   "#8b5cf6",
  ADMIN:       "#ef4444",
};

type Tab = "dashboard" | "utenti" | "ordini";

export default function AdminDashboard() {
  const [tab, setTab] = useState<Tab>("dashboard");
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [utenti, setUtenti] = useState<UtenteAdmin[]>([]);
  const [ordini, setOrdini] = useState<OrdineAdmin[]>([]);
  const [caricamento, setCaricamento] = useState(true);
  const [errore, setErrore] = useState("");
  const [messaggio, setMessaggio] = useState("");

  // Al montaggio carichiamo tutto in parallelo
  useEffect(() => {
    Promise.all([
      adminService.getDashboard(),
      adminService.getUtenti(),
      adminService.getTuttiOrdini(),
    ])
      .then(([resStats, resUtenti, resOrdini]) => {
        setStats(resStats.data);
        setUtenti(resUtenti.data);
        setOrdini(resOrdini.data);
      })
      .catch(() => setErrore("Errore nel caricamento dei dati admin."))
      .finally(() => setCaricamento(false));
  }, []);

  // Mostra messaggio di successo temporaneo
  const mostraSuccesso = (testo: string) => {
    setMessaggio(testo);
    setTimeout(() => setMessaggio(""), 3000);
  };

  // Elimina un utente dopo conferma
  const eliminaUtente = async (utenteId: number, nome: string) => {
    if (!window.confirm(`Sei sicuro di voler eliminare "${nome}"? L'azione è irreversibile.`)) {
      return;
    }
    try {
      await adminService.eliminaUtente(utenteId);
      setUtenti((prev) => prev.filter((u) => u.id !== utenteId));
      mostraSuccesso(`Utente "${nome}" eliminato.`);
    } catch {
      setErrore("Errore nell'eliminazione dell'utente.");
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
    <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "32px 16px" }}>
      <h1 style={{ fontSize: "28px", fontWeight: "bold", color: "#e8651a", marginBottom: "24px" }}>
        ⚙️ Pannello Admin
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

      {/* Tabs navigazione */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "28px", flexWrap: "wrap" }}>
        {[
          { key: "dashboard", label: "📊 Dashboard" },
          { key: "utenti",    label: `👥 Utenti (${utenti.length})` },
          { key: "ordini",    label: `📋 Ordini (${ordini.length})` },
        ].map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setTab(key as Tab)}
            style={{
              padding: "10px 20px",
              borderRadius: "10px",
              border: "none",
              fontWeight: "600",
              cursor: "pointer",
              backgroundColor: tab === key ? "#e8651a" : "#2c2c2c",
              color: tab === key ? "white" : "#f5e6d3",
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ============ TAB DASHBOARD ============ */}
      {tab === "dashboard" && stats && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
            gap: "16px",
          }}
        >
          {[
            { label: "Utenti totali",    valore: stats.totaleUtenti,    emoji: "👥", colore: "#3b82f6" },
            { label: "Ordini totali",    valore: stats.totaleOrdini,    emoji: "📦", colore: "#e8651a" },
            { label: "Ristoranti",       valore: stats.totaleRistoranti, emoji: "🏠", colore: "#2d5016" },
            { label: "Ordini in corso",  valore: stats.ordiniInCorso,   emoji: "🛵", colore: "#8b5cf6" },
          ].map(({ label, valore, emoji, colore }) => (
            <div
              key={label}
              style={{
                padding: "24px",
                borderRadius: "16px",
                backgroundColor: "#2c2c2c",
                border: `1px solid ${colore}55`,
                textAlign: "center",
              }}
            >
              <div style={{ fontSize: "36px", marginBottom: "8px" }}>{emoji}</div>
              <div style={{ fontSize: "36px", fontWeight: "bold", color: colore, marginBottom: "4px" }}>
                {valore}
              </div>
              <div style={{ fontSize: "14px", color: "#f5e6d3", opacity: 0.7 }}>{label}</div>
            </div>
          ))}
        </div>
      )}

      {/* ============ TAB UTENTI ============ */}
      {tab === "utenti" && (
        <div>
          {utenti.length === 0 ? (
            <p style={{ color: "#f5e6d3", opacity: 0.6 }}>Nessun utente registrato.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {utenti.map((utente) => (
                <div
                  key={utente.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "14px 18px",
                    borderRadius: "12px",
                    backgroundColor: "#2c2c2c",
                    border: "1px solid #3a3a3a",
                    flexWrap: "wrap",
                    gap: "8px",
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                      <span style={{ fontWeight: "bold", color: "#f5e6d3" }}>{utente.nome}</span>
                      {/* Badge ruolo */}
                      <span
                        style={{
                          fontSize: "11px",
                          padding: "2px 8px",
                          borderRadius: "20px",
                          backgroundColor: (coloriRuolo[utente.ruolo] ?? "#888") + "25",
                          color: coloriRuolo[utente.ruolo] ?? "#888",
                          fontWeight: "600",
                        }}
                      >
                        {utente.ruolo}
                      </span>
                    </div>
                    <p style={{ fontSize: "13px", color: "#f5e6d3", opacity: 0.55, marginTop: "2px" }}>
                      {utente.email}
                      {utente.telefono && ` · ${utente.telefono}`}
                    </p>
                    <p style={{ fontSize: "11px", color: "#f5e6d3", opacity: 0.4 }}>
                      Registrato: {new Date(utente.createdAt).toLocaleDateString("it-IT")}
                    </p>
                  </div>

                  {/* Non permettiamo di eliminare gli admin */}
                  {utente.ruolo !== "ADMIN" && (
                    <button
                      onClick={() => eliminaUtente(utente.id, utente.nome)}
                      style={{
                        padding: "6px 14px",
                        borderRadius: "8px",
                        border: "none",
                        backgroundColor: "#3d1a1a",
                        color: "#ff6b6b",
                        cursor: "pointer",
                        fontSize: "13px",
                        fontWeight: "600",
                      }}
                    >
                      🗑️ Elimina
                    </button>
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
            <p style={{ color: "#f5e6d3", opacity: 0.6 }}>Nessun ordine nel sistema.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {ordini.map((ordine) => {
                const info = infoStato[ordine.stato] ?? { colore: "#888", etichetta: ordine.stato };
                return (
                  <div
                    key={ordine.id}
                    style={{
                      padding: "14px 18px",
                      borderRadius: "12px",
                      backgroundColor: "#2c2c2c",
                      border: "1px solid #3a3a3a",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px", marginBottom: "8px" }}>
                      <span style={{ fontWeight: "bold", color: "#e8651a" }}>Ordine #{ordine.id}</span>
                      <span
                        style={{
                          fontSize: "12px",
                          padding: "2px 10px",
                          borderRadius: "20px",
                          backgroundColor: info.colore + "25",
                          color: info.colore,
                          fontWeight: "600",
                        }}
                      >
                        {info.etichetta}
                      </span>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4px", fontSize: "13px" }}>
                      <span style={{ color: "#f5e6d3", opacity: 0.7 }}>
                        👤 {ordine.cliente.nome} ({ordine.cliente.email})
                      </span>
                      <span style={{ color: "#f5e6d3", opacity: 0.7 }}>
                        🏠 {ordine.ristorante.nome}
                      </span>
                      <span style={{ color: "#f5e6d3", opacity: 0.5 }}>
                        📍 {ordine.indirizzoConsegna}
                      </span>
                      <span style={{ color: "#f5e6d3", opacity: 0.5 }}>
                        🛵 {ordine.fattorino?.nome ?? "Nessun fattorino"}
                      </span>
                    </div>

                    <div style={{ marginTop: "8px", display: "flex", justifyContent: "space-between" }}>
                      <span style={{ fontSize: "11px", color: "#f5e6d3", opacity: 0.4 }}>
                        {new Date(ordine.createdAt).toLocaleDateString("it-IT", {
                          day: "2-digit", month: "2-digit", year: "numeric",
                          hour: "2-digit", minute: "2-digit",
                        })}
                      </span>
                      <span style={{ fontWeight: "bold", color: "#e8651a" }}>
                        €{ordine.totale.toFixed(2)}
                      </span>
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
