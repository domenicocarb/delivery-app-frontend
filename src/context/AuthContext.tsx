import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import type { Utente } from "../types";

// Definiamo la forma del context
interface AuthContextType {
  utente: Utente | null;
  token: string | null;
  login: (token: string, utente: Utente) => void;
  logout: () => void;
  isLoading: boolean;
}

// Creiamo il context
const AuthContext = createContext<AuthContextType | null>(null);

// Provider — avvolge tutta l'app e rende disponibile lo stato auth
export function AuthProvider({ children }: { children: ReactNode }) {
  const [utente, setUtente] = useState<Utente | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Al caricamento dell'app controlliamo se c'è già un token salvato
  // Così l'utente rimane loggato anche dopo aver ricaricato la pagina
  useEffect(() => {
    const tokenSalvato = localStorage.getItem("token");
    const utenteSalvato = localStorage.getItem("utente");

    if (tokenSalvato && utenteSalvato) {
      setToken(tokenSalvato);
      setUtente(JSON.parse(utenteSalvato));
    }
    setIsLoading(false);
  }, []);

  // Salviamo token e utente nel localStorage quando si fa login
  const login = (nuovoToken: string, nuovoUtente: Utente) => {
    localStorage.setItem("token", nuovoToken);
    localStorage.setItem("utente", JSON.stringify(nuovoUtente));
    setToken(nuovoToken);
    setUtente(nuovoUtente);
  };

  // Puliamo tutto quando si fa logout
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("utente");
    setToken(null);
    setUtente(null);
  };

  return (
    <AuthContext.Provider value={{ utente, token, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

// Hook personalizzato per usare il context facilmente nei componenti
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth deve essere usato dentro AuthProvider");
  }
  return context;
}
