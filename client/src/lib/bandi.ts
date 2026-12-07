// ---------------------------------------------------------------------------
// Tipi e helper condivisi per i bandi (client/public/bandi.json)
// ---------------------------------------------------------------------------

/**
 * Voce di bandi.json. I campi obbligatori alimentano la tabella; quelli
 * facoltativi arricchiscono la scheda riepilogativa e vengono mostrati
 * solo se presenti.
 */
export interface Bando {
  apertura: string;
  fondo: string;
  titolo: string;
  scadenza: string;
  stato: string;
  link: string;
  /** Sintesi dell'avviso in 2-4 frasi */
  sintesi?: string;
  /** Soggetti che possono presentare domanda / beneficiari */
  destinatari?: string;
  /** Risorse stanziate complessivamente */
  dotazione?: string;
  /** Forma e misura del contributo (es. "fino a 50.000 € per piano") */
  contributo?: string;
  /** Modalità e canale di presentazione */
  presentazione?: string;
}

/**
 * Estrae la regione dal fondo o dal titolo
 */
export function extractRegione(bando: Bando): string {
  const regioni = [
    "Emilia-Romagna",
    "Veneto",
    "Toscana",
    "Calabria",
    "Sicilia",
    "Lombardia",
    "Piemonte",
    "Campania",
    "Lazio",
    "Puglia",
  ];

  for (const regione of regioni) {
    if (
      bando.fondo.toLowerCase().includes(regione.toLowerCase()) ||
      bando.titolo.toLowerCase().includes(regione.toLowerCase())
    ) {
      return regione;
    }
  }

  return "Nazionale";
}

/**
 * Estrae la tipologia di finanziamento dal fondo e dal titolo
 */
export function extractTipologia(bando: Bando): string {
  const fondo = bando.fondo.toLowerCase();
  const titolo = bando.titolo.toLowerCase();
  const combined = fondo + " " + titolo;

  // Tutti gli strumenti dei fondi interprofessionali (Fondimpresa, Fondirigenti,
  // FonARCom, Fon.Ter, For.Te., Fondoprofessioni, Fondir, ...) rientrano nella
  // tipologia "Fondo Interprofessionale", indipendentemente da parole come
  // "formazione" o "voucher" nel titolo. Si guarda solo il campo "fondo".
  if (/^(fon|for\.te)/.test(fondo.trim())) {
    return "Fondo Interprofessionale";
  }

  if (combined.includes("formazione") || combined.includes("fse")) {
    return "Formazione";
  }
  if (combined.includes("fesr") || combined.includes("investimento")) {
    return "Investimento / FESR";
  }
  if (combined.includes("fondo perduto") || combined.includes("voucher")) {
    return "Fondo Perduto";
  }
  if (combined.includes("credito")) {
    return "Credito d'Imposta";
  }
  if (combined.includes("interprofessionale") || combined.includes("fon")) {
    return "Fondo Interprofessionale";
  }

  return "Altro";
}

/**
 * Apre un link esterno in una finestra del browser ridimensionata e centrata
 */
export function openInSizedWindow(url: string) {
  const width = 980;
  const height = 720;
  const left = Math.max(0, window.screenX + (window.outerWidth - width) / 2);
  const top = Math.max(0, window.screenY + (window.outerHeight - height) / 2);
  window.open(
    url,
    "_blank",
    `noopener,noreferrer,width=${width},height=${height},left=${Math.floor(left)},top=${Math.floor(top)}`
  );
}
