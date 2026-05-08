import axios from "axios";

// URL base del nostro backend
const API_URL = "http://localhost:3000/api";

// Creiamo un'istanza axios con configurazione base
const api = axios.create({
  baseURL: API_URL,
});

// Interceptor — viene eseguito prima di ogni richiesta
// Aggiunge automaticamente il token JWT nell'header Authorization
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ---- AUTH ----
export const authService = {
  registra: (data: {
    nome: string;
    email: string;
    password: string;
    ruolo: string;
    telefono?: string;
  }) => api.post("/auth/registra", data),

  login: (data: { email: string; password: string }) =>
    api.post("/auth/login", data),
};

// ---- CLIENTE ----
export const clienteService = {
  getProfilo: () => api.get("/cliente/profilo"),
  getRistoranti: () => api.get("/cliente/ristoranti"),
  getMenu: (ristoranteId: number) =>
    api.get(`/cliente/ristoranti/${ristoranteId}/menu`),
  creaOrdine: (data: {
    ristoranteId: number;
    indirizzoConsegna: string;
    piatti: { piattoId: number; quantita: number }[];
  }) => api.post("/cliente/ordini", data),
  getOrdini: () => api.get("/cliente/ordini"),
};

// ---- RISTORATORE ----
export const ristoranteService = {
  creaRistorante: (data: {
    nome: string;
    indirizzo: string;
    categoria: string;
    orari: string;
  }) => api.post("/ristorante", data),
  getMieiRistoranti: () => api.get("/ristorante"),
  aggiungiPiatto: (
    ristoranteId: number,
    data: {
      nome: string;
      descrizione?: string;
      prezzo: number;
    },
  ) => api.post(`/ristorante/${ristoranteId}/piatti`, data),
  getOrdiniRicevuti: () => api.get("/ristorante/ordini"),
  aggiornaStatoOrdine: (ordineId: number, stato: string) =>
    api.put(`/ristorante/ordini/${ordineId}`, { stato }),
};

// ---- FATTORINO ----
export const fattorinoService = {
  getOrdiniDisponibili: () => api.get("/fattorino/ordini/disponibili"),
  accettaOrdine: (ordineId: number) =>
    api.put(`/fattorino/ordini/${ordineId}/accetta`, {}),
  getMieiOrdini: () => api.get("/fattorino/ordini"),
  aggiornaConsegna: (ordineId: number, stato: string) =>
    api.put(`/fattorino/ordini/${ordineId}`, { stato }),
  aggiornaPostizione: (data: { lat: number; lng: number; ordineId: number }) =>
    api.post("/fattorino/posizione", data),
};

// ---- ADMIN ----
export const adminService = {
  getDashboard: () => api.get("/admin/dashboard"),
  getUtenti: () => api.get("/admin/utenti"),
  getTuttiOrdini: () => api.get("/admin/ordini"),
  eliminaUtente: (utenteId: number) => api.delete(`/admin/utenti/${utenteId}`),
};

export default api;
