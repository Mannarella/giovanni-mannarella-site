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

const MESI_IT: Record<string, number> = {
  gen: 0, feb: 1, mar: 2, apr: 3, mag: 4, giu: 5,
  lug: 6, ago: 7, set: 8, sett: 8, ott: 9, nov: 10, dic: 11,
};

/**
 * Data di apertura dal campo "apertura" ("01 dic 2026", "dal 23 feb 2026",
 * "01/12/2026"), oppure null se il campo non contiene una data (es. "Aperto").
 */
export function parseApertura(apertura: string): Date | null {
  const clean = (apertura || "").toLowerCase().replace(/^dal?l?['’]?\s*/, "").trim();
  const parts = clean.split(/\s+/);
  if (parts.length >= 3) {
    const day = parseInt(parts[0], 10);
    const month = MESI_IT[parts[1].replace(/\.$/, "")];
    const year = parseInt(parts[2], 10);
    if (!isNaN(day) && month !== undefined && !isNaN(year)) return new Date(year, month, day);
  }
  const m = clean.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (m) return new Date(parseInt(m[3], 10), parseInt(m[2], 10) - 1, parseInt(m[1], 10));
  return null;
}

/**
 * Testo dell'apertura per la scheda: "Aperto dal …" se la data è già
 * raggiunta, "In apertura dal …" se è futura. Senza data: "Già aperto"
 * per gli avvisi aperti, altrimenti il valore del campo.
 */
export function aperturaLabel(bando: Bando): string {
  const data = parseApertura(bando.apertura);
  if (data) {
    const testo = data.toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" });
    const oggi = new Date();
    oggi.setHours(0, 0, 0, 0);
    return data <= oggi ? `Aperto dal ${testo}` : `In apertura dal ${testo}`;
  }
  return bando.stato === "Aperto" ? "Già aperto" : bando.apertura;
}

/** Scadenza in forma estesa ("18 dicembre 2026") se il campo contiene una data */
export function scadenzaLabel(bando: Bando): string {
  const data = parseApertura(bando.scadenza);
  return data
    ? data.toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" })
    : bando.scadenza;
}

/**
 * Identificativo leggibile del bando per i link diretti alla scheda:
 * /opportunita?bando=<slug>
 */
export function bandoSlug(bando: Bando): string {
  return `${bando.fondo} ${bando.titolo}`
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\([^)]*\)/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90)
    .replace(/-+$/g, "");
}

/** Indirizzo pubblico della scheda del bando */
export function bandoUrl(bando: Bando): string {
  return `${window.location.origin}/opportunita?bando=${bandoSlug(bando)}`;
}
