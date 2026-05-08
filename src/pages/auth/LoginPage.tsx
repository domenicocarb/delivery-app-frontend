import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { authService } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import type { AuthResponse } from "../../types";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errore, setErrore] = useState("");
  const [caricamento, setCaricamento] = useState(false);
  // Teniamo traccia del campo attivo per colorare il bordo
  const [fieldFocus, setFieldFocus] = useState<string | null>(null);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrore("");
    setCaricamento(true);

    try {
      const risposta = await authService.login({ email, password });
      const data: AuthResponse = risposta.data;

      login(data.token, data.utente);

      // Reindirizzo alla dashboard giusta in base al ruolo
      switch (data.utente.ruolo) {
        case "CLIENTE":    navigate("/cliente");    break;
        case "RISTORATORE": navigate("/ristorante"); break;
        case "FATTORINO":  navigate("/fattorino");  break;
        case "ADMIN":      navigate("/admin");      break;
      }
    } catch (err: unknown) {
      // Mostriamo l'errore reale del backend, non un messaggio generico
      if (axios.isAxiosError(err)) {
        const msg = err.response?.data?.errore as string | undefined;
        if (msg) {
          setErrore(msg);
        } else if (!err.response) {
          setErrore("Server non raggiungibile. Verifica che il backend sia attivo sulla porta 3000.");
        } else {
          setErrore(`Errore del server (${err.response.status}). Riprova.`);
        }
      } else {
        setErrore("Errore imprevisto. Riprova.");
      }
    } finally {
      setCaricamento(false);
    }
  };

  // Stile comune per i campi input con bordo arancione al focus
  const inputStyle = (field: string): React.CSSProperties => ({
    width: "100%",
    padding: "12px 16px",
    borderRadius: "10px",
    outline: "none",
    backgroundColor: "#1a1a1a",
    color: "#f5e6d3",
    border: fieldFocus === field ? "1.5px solid #e8651a" : "1.5px solid #2e2e2e",
    fontSize: "15px",
    transition: "border-color 0.2s",
    boxSizing: "border-box",
  });

  return (
    <div style={{ minHeight: "100vh", display: "flex" }}>

      {/* ---- PANNELLO SINISTRO: brand + atmosfera ---- */}
      <div
        style={{
          display: "none",
          width: "45%",
          background: "linear-gradient(155deg, #0f0700 0%, #3d1a08 45%, #1a2e10 100%)",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "60px 48px",
          position: "relative",
          overflow: "hidden",
        }}
        className="md-left-panel"
      >
        {/* Alone decorativo in alto */}
        <div style={{
          position: "absolute", top: "-80px", left: "-80px",
          width: "320px", height: "320px", borderRadius: "50%",
          background: "radial-gradient(circle, #e8651a22 0%, transparent 70%)",
          pointerEvents: "none",
        }} />
        {/* Alone decorativo in basso */}
        <div style={{
          position: "absolute", bottom: "-60px", right: "-60px",
          width: "260px", height: "260px", borderRadius: "50%",
          background: "radial-gradient(circle, #2d501622 0%, transparent 70%)",
          pointerEvents: "none",
        }} />

        <div style={{ textAlign: "center", zIndex: 1 }}>
          <div style={{ fontSize: "72px", marginBottom: "20px", lineHeight: 1 }}>🍕</div>
          <h1 style={{ fontSize: "38px", fontWeight: "800", color: "#e8651a", letterSpacing: "-1px" }}>
            DeliveryApp
          </h1>
          <p style={{ color: "#f5e6d3", opacity: 0.65, marginTop: "12px", fontSize: "15px", lineHeight: 1.6 }}>
            Il cibo che ami,<br />consegnato a casa tua
          </p>
        </div>

        {/* Features */}
        <div style={{ marginTop: "52px", display: "flex", flexDirection: "column", gap: "16px", zIndex: 1 }}>
          {[
            { emoji: "🛵", testo: "Consegna rapida in tutta la città" },
            { emoji: "🍽️", testo: "Centinaia di ristoranti locali" },
            { emoji: "📦", testo: "Traccia il tuo ordine in tempo reale" },
          ].map(({ emoji, testo }) => (
            <div key={testo} style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <span style={{ fontSize: "22px" }}>{emoji}</span>
              <span style={{ color: "#f5e6d3", opacity: 0.75, fontSize: "14px" }}>{testo}</span>
            </div>
          ))}
        </div>

        {/* Divisore orizzontale decorativo */}
        <div style={{
          marginTop: "52px", width: "60px", height: "3px",
          background: "linear-gradient(90deg, #e8651a, #2d5016)",
          borderRadius: "2px", zIndex: 1,
        }} />
      </div>

      {/* ---- PANNELLO DESTRO: form di login ---- */}
      <div
        style={{
          flex: 1,
          backgroundColor: "#111111",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "40px 24px",
        }}
      >
        <div style={{ width: "100%", maxWidth: "400px" }}>

          {/* Logo mobile (visibile solo su schermi piccoli) */}
          <div style={{ textAlign: "center", marginBottom: "36px" }}>
            <div style={{ fontSize: "52px", marginBottom: "10px" }}>🍕</div>
            <h1 style={{ fontSize: "28px", fontWeight: "800", color: "#e8651a" }}>
              DeliveryApp
            </h1>
            <p style={{ color: "#f5e6d3", opacity: 0.55, marginTop: "6px", fontSize: "14px" }}>
              Accedi al tuo account
            </p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>

            {/* Email */}
            <div>
              <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#f5e6d3", marginBottom: "6px" }}>
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onFocus={() => setFieldFocus("email")}
                onBlur={() => setFieldFocus(null)}
                required
                placeholder="nome@esempio.com"
                style={inputStyle("email")}
              />
            </div>

            {/* Password */}
            <div>
              <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#f5e6d3", marginBottom: "6px" }}>
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onFocus={() => setFieldFocus("password")}
                onBlur={() => setFieldFocus(null)}
                required
                placeholder="••••••••"
                style={inputStyle("password")}
              />
            </div>

            {/* Messaggio di errore reale */}
            {errore && (
              <div style={{
                padding: "12px 16px",
                borderRadius: "10px",
                backgroundColor: "#2a0a0a",
                border: "1px solid #5a1a1a",
                color: "#ff7070",
                fontSize: "14px",
                lineHeight: 1.5,
              }}>
                ⚠️ {errore}
              </div>
            )}

            {/* Bottone accedi */}
            <button
              type="submit"
              disabled={caricamento}
              style={{
                width: "100%",
                padding: "14px",
                borderRadius: "10px",
                border: "none",
                backgroundColor: caricamento ? "#3a3a3a" : "#e8651a",
                color: caricamento ? "#888" : "white",
                fontWeight: "700",
                fontSize: "15px",
                cursor: caricamento ? "not-allowed" : "pointer",
                letterSpacing: "0.3px",
                transition: "background-color 0.2s",
              }}
            >
              {caricamento ? "Accesso in corso..." : "Accedi"}
            </button>
          </form>

          {/* Link registrazione */}
          <p style={{ textAlign: "center", marginTop: "24px", fontSize: "14px", color: "#f5e6d3", opacity: 0.6 }}>
            Non hai un account?{" "}
            <Link to="/registra" style={{ color: "#e8651a", fontWeight: "600", textDecoration: "none" }}>
              Registrati gratis
            </Link>
          </p>
        </div>
      </div>

      {/* CSS inline per il pannello sinistro responsive (no Tailwind media query) */}
      <style>{`
        @media (min-width: 768px) {
          .md-left-panel { display: flex !important; }
        }
      `}</style>
    </div>
  );
}
