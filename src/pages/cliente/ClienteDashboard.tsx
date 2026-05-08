import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { clienteService } from "../../services/api";
import type { Ristorante } from "../../types";

// Icone emoji per le categorie più comuni
const iconeCategorie: Record<string, string> = {
  Pizza: "🍕",
  Burger: "🍔",
  Sushi: "🍱",
  Cinese: "🥡",
  Italiano: "🍝",
  Messicano: "🌮",
  Poke: "🥗",
  Kebab: "🥙",
};

// Stile condiviso per i card dei ristoranti
const cardStyle: React.CSSProperties = {
  backgroundColor: "#2c2c2c",
  border: "1px solid #3a3a3a",
  borderRadius: "16px",
  padding: "24px",
  textDecoration: "none",
  display: "block",
  transition: "transform 0.15s, border-color 0.15s",
  cursor: "pointer",
};

export default function ClienteDashboard() {
  const [ristoranti, setRistoranti] = useState<Ristorante[]>([]);
  const [caricamento, setCaricamento] = useState(true);
  const [errore, setErrore] = useState("");

  // Carichiamo i ristoranti attivi al montaggio della pagina
  useEffect(() => {
    clienteService
      .getRistoranti()
      .then((res) => setRistoranti(res.data))
      .catch(() => setErrore("Impossibile caricare i ristoranti. Riprova più tardi."))
      .finally(() => setCaricamento(false));
  }, []);

  return (
    <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "32px 16px" }}>
      {/* Intestazione con link agli ordini */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          marginBottom: "32px",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <div>
          <h1 style={{ fontSize: "32px", fontWeight: "bold", color: "#e8651a" }}>
            🍽️ Ristoranti
          </h1>
          <p style={{ color: "#f5e6d3", opacity: 0.7, marginTop: "4px" }}>
            Scegli dove ordinare
          </p>
        </div>

        <Link
          to="/cliente/ordini"
          style={{
            padding: "10px 20px",
            backgroundColor: "#2d5016",
            color: "#f5e6d3",
            borderRadius: "10px",
            textDecoration: "none",
            fontWeight: "600",
            fontSize: "14px",
          }}
        >
          📦 I miei ordini
        </Link>
      </div>

      {/* Stato caricamento */}
      {caricamento && (
        <p style={{ color: "#f5e6d3", opacity: 0.7 }}>Caricamento ristoranti...</p>
      )}

      {/* Errore di rete */}
      {errore && (
        <div
          style={{
            padding: "14px",
            borderRadius: "10px",
            backgroundColor: "#3d1a1a",
            color: "#ff6b6b",
          }}
        >
          {errore}
        </div>
      )}

      {/* Nessun ristorante disponibile */}
      {!caricamento && !errore && ristoranti.length === 0 && (
        <p style={{ color: "#f5e6d3", opacity: 0.6 }}>
          Nessun ristorante disponibile al momento.
        </p>
      )}

      {/* Griglia ristoranti */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
          gap: "20px",
        }}
      >
        {ristoranti.map((ristorante) => (
          <Link
            key={ristorante.id}
            to={`/cliente/ristorante/${ristorante.id}`}
            style={cardStyle}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.transform = "translateY(-4px)";
              (e.currentTarget as HTMLElement).style.borderColor = "#e8651a";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
              (e.currentTarget as HTMLElement).style.borderColor = "#3a3a3a";
            }}
          >
            {/* Icona categoria */}
            <div style={{ fontSize: "40px", marginBottom: "12px" }}>
              {iconeCategorie[ristorante.categoria] ?? "🍽️"}
            </div>

            {/* Nome */}
            <h2 style={{ fontSize: "20px", fontWeight: "bold", color: "#e8651a", marginBottom: "6px" }}>
              {ristorante.nome}
            </h2>

            {/* Indirizzo */}
            <p style={{ fontSize: "13px", color: "#f5e6d3", opacity: 0.65, marginBottom: "12px" }}>
              📍 {ristorante.indirizzo}
            </p>

            {/* Categoria + orari */}
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
              <span
                style={{
                  fontSize: "12px",
                  padding: "3px 10px",
                  borderRadius: "20px",
                  backgroundColor: "#2d5016",
                  color: "#f5e6d3",
                  fontWeight: "600",
                }}
              >
                {ristorante.categoria}
              </span>
              <span style={{ fontSize: "12px", color: "#f5e6d3", opacity: 0.55 }}>
                🕐 {ristorante.orari}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
