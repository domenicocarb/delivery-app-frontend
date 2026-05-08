// Tipi condivisi tra tutti i componenti del frontend

export interface Utente {
  id: number;
  nome: string;
  email: string;
  ruolo: "CLIENTE" | "FATTORINO" | "RISTORATORE" | "ADMIN";
  telefono?: string;
}

export interface Ristorante {
  id: number;
  nome: string;
  indirizzo: string;
  categoria: string;
  orari: string;
  attivo: boolean;
}

export interface Piatto {
  id: number;
  nome: string;
  descrizione?: string;
  prezzo: number;
  disponibile: boolean;
  ristoranteId: number;
}

export interface OrdinePiatto {
  id: number;
  quantita: number;
  prezzoUnitario: number;
  piatto: { nome: string; prezzo: number };
}

export interface Ordine {
  id: number;
  stato: StatoOrdine;
  indirizzoConsegna: string;
  totale: number;
  createdAt: string;
  ristorante: { nome: string };
  fattorino?: { nome: string };
  ordinePiatti: OrdinePiatto[];
}

export type StatoOrdine =
  | "IN_ATTESA"
  | "CONFERMATO"
  | "IN_PREPARAZIONE"
  | "PRONTO"
  | "IN_CONSEGNA"
  | "CONSEGNATO"
  | "ANNULLATO";

export interface AuthResponse {
  token: string;
  utente: Utente;
  messaggio: string;
}

// Elemento del carrello
export interface ElementoCarrello {
  piatto: Piatto;
  quantita: number;
}
