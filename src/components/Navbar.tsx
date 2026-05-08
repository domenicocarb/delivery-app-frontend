import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";

// Mappa ogni ruolo al suo percorso home
const percorsoPerRuolo: Record<string, string> = {
  CLIENTE: "/cliente",
  RISTORATORE: "/ristorante",
  FATTORINO: "/fattorino",
  ADMIN: "/admin",
};

// Etichetta leggibile per il ruolo
const etichettaRuolo: Record<string, string> = {
  CLIENTE: "Cliente",
  RISTORATORE: "Ristoratore",
  FATTORINO: "Fattorino",
  ADMIN: "Admin",
};

export default function Navbar() {
  const { utente, logout } = useAuth();
  const navigate = useNavigate();

  // Se l'utente non è loggato non mostriamo la navbar
  if (!utente) return null;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav
      style={{
        backgroundColor: "#2c2c2c",
        borderBottom: "2px solid #e8651a",
        position: "sticky",
        top: 0,
        zIndex: 100,
      }}
    >
      <div
        className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between"
        style={{ flexWrap: "wrap", gap: "8px" }}
      >
        {/* Logo — cliccabile porta alla dashboard del ruolo */}
        <Link
          to={percorsoPerRuolo[utente.ruolo]}
          style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: "8px" }}
        >
          <span style={{ fontSize: "24px" }}>🍕</span>
          <span style={{ fontWeight: "bold", fontSize: "20px", color: "#e8651a" }}>
            DeliveryApp
          </span>
        </Link>

        {/* Dati utente + logout */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <span style={{ fontSize: "14px", color: "#f5e6d3" }}>
            Ciao, <strong>{utente.nome}</strong>
          </span>

          {/* Badge ruolo */}
          <span
            style={{
              fontSize: "12px",
              padding: "3px 8px",
              borderRadius: "12px",
              backgroundColor: "#2d5016",
              color: "#f5e6d3",
              fontWeight: "600",
            }}
          >
            {etichettaRuolo[utente.ruolo] ?? utente.ruolo}
          </span>

          {/* Bottone logout */}
          <button
            onClick={handleLogout}
            style={{
              fontSize: "14px",
              padding: "6px 14px",
              borderRadius: "8px",
              backgroundColor: "#e8651a",
              color: "white",
              border: "none",
              cursor: "pointer",
              fontWeight: "600",
            }}
          >
            Esci
          </button>
        </div>
      </div>
    </nav>
  );
}
