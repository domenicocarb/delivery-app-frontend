import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { authService } from "../../services/api";

export default function RegistraPage() {
  const [form, setForm] = useState({
    nome: "",
    email: "",
    password: "",
    ruolo: "CLIENTE",
    telefono: "",
  });
  const [errore, setErrore] = useState("");
  const [caricamento, setCaricamento] = useState(false);
  // Teniamo traccia del campo attivo per il bordo arancione
  const [fieldFocus, setFieldFocus] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrore("");
    setCaricamento(true);

    try {
      await authService.registra(form);
      // Dopo la registrazione andiamo al login
      navigate("/login");
    } catch (err: unknown) {
      // Mostriamo il messaggio reale dal backend: email duplicata, server giù, ecc.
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

  // Stile dinamico per i campi: bordo arancione quando attivo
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

      {/* ---- PANNELLO SINISTRO: brand (solo desktop) ---- */}
      <div
        className="md-left-panel"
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
      >
        {/* Aloni decorativi */}
        <div style={{
          position: "absolute", top: "-80px", left: "-80px",
          width: "320px", height: "320px", borderRadius: "50%",
          background: "radial-gradient(circle, #e8651a22 0%, transparent 70%)",
          pointerEvents: "none",
        }} />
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
            Inizia oggi,<br />il primo ordine è a portata di click
          </p>
        </div>

        {/* Ruoli disponibili */}
        <div style={{ marginTop: "52px", display: "flex", flexDirection: "column", gap: "16px", zIndex: 1 }}>
          {[
            { emoji: "👤", testo: "Cliente — ordina dai migliori ristoranti" },
            { emoji: "🍽️", testo: "Ristoratore — gestisci il tuo locale" },
            { emoji: "🛵", testo: "Fattorino — guadagna con le consegne" },
          ].map(({ emoji, testo }) => (
            <div key={testo} style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <span style={{ fontSize: "22px" }}>{emoji}</span>
              <span style={{ color: "#f5e6d3", opacity: 0.75, fontSize: "14px" }}>{testo}</span>
            </div>
          ))}
        </div>

        <div style={{
          marginTop: "52px", width: "60px", height: "3px",
          background: "linear-gradient(90deg, #e8651a, #2d5016)",
          borderRadius: "2px", zIndex: 1,
        }} />
      </div>

      {/* ---- PANNELLO DESTRO: form di registrazione ---- */}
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
        <div style={{ width: "100%", maxWidth: "420px" }}>

          {/* Header */}
          <div style={{ textAlign: "center", marginBottom: "32px" }}>
            <div style={{ fontSize: "48px", marginBottom: "10px" }}>🍕</div>
            <h1 style={{ fontSize: "26px", fontWeight: "800", color: "#e8651a" }}>
              Crea il tuo account
            </h1>
            <p style={{ color: "#f5e6d3", opacity: 0.55, marginTop: "6px", fontSize: "14px" }}>
              Unisciti a DeliveryApp — è gratis!
            </p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "18px" }}>

            {/* Nome */}
            <div>
              <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#f5e6d3", marginBottom: "6px" }}>
                Nome completo
              </label>
              <input
                type="text"
                name="nome"
                value={form.nome}
                onChange={handleChange}
                onFocus={() => setFieldFocus("nome")}
                onBlur={() => setFieldFocus(null)}
                required
                placeholder="Mario Rossi"
                style={inputStyle("nome")}
              />
            </div>

            {/* Email */}
            <div>
              <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#f5e6d3", marginBottom: "6px" }}>
                Email
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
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
                name="password"
                value={form.password}
                onChange={handleChange}
                onFocus={() => setFieldFocus("password")}
                onBlur={() => setFieldFocus(null)}
                required
                placeholder="••••••••"
                style={inputStyle("password")}
              />
            </div>

            {/* Telefono + Ruolo sulla stessa riga */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              <div>
                <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#f5e6d3", marginBottom: "6px" }}>
                  Telefono
                </label>
                <input
                  type="tel"
                  name="telefono"
                  value={form.telefono}
                  onChange={handleChange}
                  onFocus={() => setFieldFocus("telefono")}
                  onBlur={() => setFieldFocus(null)}
                  placeholder="3331234567"
                  style={inputStyle("telefono")}
                />
              </div>
              <div>
                <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#f5e6d3", marginBottom: "6px" }}>
                  Ruolo
                </label>
                <select
                  name="ruolo"
                  value={form.ruolo}
                  onChange={handleChange}
                  onFocus={() => setFieldFocus("ruolo")}
                  onBlur={() => setFieldFocus(null)}
                  style={{ ...inputStyle("ruolo"), cursor: "pointer" }}
                >
                  <option value="CLIENTE">👤 Cliente</option>
                  <option value="RISTORATORE">🍽️ Ristoratore</option>
                  <option value="FATTORINO">🛵 Fattorino</option>
                </select>
              </div>
            </div>

            {/* Errore reale dal backend */}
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

            {/* Bottone registrati */}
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
              {caricamento ? "Registrazione in corso..." : "Crea account"}
            </button>
          </form>

          {/* Link al login */}
          <p style={{ textAlign: "center", marginTop: "24px", fontSize: "14px", color: "#f5e6d3", opacity: 0.6 }}>
            Hai già un account?{" "}
            <Link to="/login" style={{ color: "#e8651a", fontWeight: "600", textDecoration: "none" }}>
              Accedi
            </Link>
          </p>
        </div>
      </div>

      {/* Media query per mostrare il pannello sinistro su desktop */}
      <style>{`
        @media (min-width: 768px) {
          .md-left-panel { display: flex !important; }
        }
      `}</style>
    </div>
  );
}
