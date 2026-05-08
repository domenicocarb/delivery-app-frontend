import { Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { useAuth } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

// Pagine autenticazione
import LoginPage from "./pages/auth/LoginPage";
import RegistraPage from "./pages/auth/RegistraPage";

// Pagine cliente
import ClienteDashboard from "./pages/cliente/ClienteDashboard";
import MenuPage from "./pages/cliente/MenuPage";
import OrdiniPage from "./pages/cliente/OrdiniPage";

// Pagina ristoratore
import RistoranteDashboard from "./pages/ristorante/RistoranteDashboard";

// Pagina fattorino
import FattorinoPage from "./pages/fattorino/FattorinoPage";

// Pagina admin
import AdminDashboard from "./pages/admin/AdminDashboard";

// Contenuto principale — separato da App per poter usare useAuth dentro AuthProvider
function AppContent() {
  const { utente } = useAuth();

  return (
    <>
      {/* La navbar compare solo se l'utente è loggato */}
      {utente && <Navbar />}

      <Routes>
        {/* Redirect dalla root al login */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* Route pubbliche */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/registra" element={<RegistraPage />} />

        {/* Dashboard cliente */}
        <Route
          path="/cliente"
          element={
            <ProtectedRoute ruoloRichiesto="CLIENTE">
              <ClienteDashboard />
            </ProtectedRoute>
          }
        />

        {/* Menu di un singolo ristorante con carrello */}
        <Route
          path="/cliente/ristorante/:id"
          element={
            <ProtectedRoute ruoloRichiesto="CLIENTE">
              <MenuPage />
            </ProtectedRoute>
          }
        />

        {/* Storico ordini del cliente */}
        <Route
          path="/cliente/ordini"
          element={
            <ProtectedRoute ruoloRichiesto="CLIENTE">
              <OrdiniPage />
            </ProtectedRoute>
          }
        />

        {/* Dashboard ristoratore */}
        <Route
          path="/ristorante"
          element={
            <ProtectedRoute ruoloRichiesto="RISTORATORE">
              <RistoranteDashboard />
            </ProtectedRoute>
          }
        />

        {/* Dashboard fattorino */}
        <Route
          path="/fattorino"
          element={
            <ProtectedRoute ruoloRichiesto="FATTORINO">
              <FattorinoPage />
            </ProtectedRoute>
          }
        />

        {/* Dashboard admin */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute ruoloRichiesto="ADMIN">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* Fallback — qualsiasi altra URL torna al login */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </>
  );
}

// App avvolge tutto con AuthProvider così useAuth funziona in tutta l'app
export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
