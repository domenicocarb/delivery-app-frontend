import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import type { ReactNode } from "react";

interface Props {
  children: ReactNode;
  ruoloRichiesto?: string;
}

// Reindirizza al login se l'utente non è autenticato.
// Se ruoloRichiesto è specificato, controlla anche il ruolo
// e reindirizza alla dashboard corretta se il ruolo non corrisponde.
export default function ProtectedRoute({ children, ruoloRichiesto }: Props) {
  const { utente, isLoading } = useAuth();

  // Mostriamo un loader mentre verifichiamo il token salvato
  if (isLoading) {
    return (
      <div
        style={{
          minHeight: "100vh",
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

  // Utente non loggato → login
  if (!utente) {
    return <Navigate to="/login" replace />;
  }

  // Ruolo sbagliato → dashboard corretta per questo utente
  if (ruoloRichiesto && utente.ruolo !== ruoloRichiesto) {
    const percorsi: Record<string, string> = {
      CLIENTE: "/cliente",
      RISTORATORE: "/ristorante",
      FATTORINO: "/fattorino",
      ADMIN: "/admin",
    };
    return <Navigate to={percorsi[utente.ruolo] ?? "/login"} replace />;
  }

  return <>{children}</>;
}
