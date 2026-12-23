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

const REGIONI_ITALIANE = [
  "Abruzzo",
  "Basilicata",
  "Calabria",
  "Campania",
  "Emilia-Romagna",
  "Friuli Venezia Giulia",
  "Lazio",
  "Liguria",
  "Lombardia",
  "Marche",
  "Molise",
  "Piemonte",
  "Puglia",
  "Sardegna",
  "Sicilia",
  "Toscana",
  "Trentino-Alto Adige",
  "Umbria",
  "Valle d'Aosta",
  "Veneto",
];

/**
 * Vero se la voce è uno strumento di un fondo interprofessionale
 * (Fondimpresa, FonDirigenti, FonARCom, Fon.Ter, For.Te., Fondoprofessioni,
 * Fondir, ...). Si guarda solo il campo "fondo".
 */
export function isFondoInterprofessionale(bando: Bando): boolean {
  return /^(fon|for\.te)/.test(bando.fondo.toLowerCase().trim());
}

/**
 * Estrae la regione dal campo "fondo", che segue il formato
 * "Regione <Nome> (FSE+)" oppure "Provincia autonoma di <Nome> (FSE+)".
 * In questo modo il filtro dell'archivio mostra tutte le regioni presenti
 * nell'elenco, senza una lista da aggiornare a mano. Per le voci senza
 * regione nel campo "fondo" si cerca il nome di una regione nel titolo;
 * altrimenti la voce è "Nazionale" (fondi interprofessionali, programmi
 * nazionali) o "Europeo" (Erasmus+ e altri programmi UE).
 */
export function extractRegione(bando: Bando): string {
  const fondo = bando.fondo.trim();

  const provincia = fondo.match(/^Provincia autonoma di\s+(.+?)\s*(\(|$)/i);
  if (provincia) return `Provincia autonoma di ${provincia[1].trim()}`;

  const regione = fondo.match(/^Regione\s+(.+?)\s*(\(|$)/i);
  if (regione) return regione[1].trim();

  if (isFondoInterprofessionale(bando)) return "Nazionale";

  const titolo = bando.titolo.toLowerCase();
  for (const r of REGIONI_ITALIANE) {
    if (titolo.includes(r.toLowerCase())) return r;
  }

  if (/erasmus|europe|\bue\b|commissione/i.test(fondo)) return "Europeo";

  return "Nazionale";
}

/**
 * Ambito territoriale della voce: "Regionale" se il campo "fondo" indica una
 * regione o una provincia autonoma, "Europeo" per Erasmus+ e altri programmi
 * UE, "Nazionale" per tutto il resto (fondi interprofessionali, programmi
 * nazionali).
 */
export function extractAmbito(bando: Bando): "Regionale" | "Nazionale" | "Europeo" {
  const regione = extractRegione(bando);
  if (regione === "Europeo") return "Europeo";
  if (regione === "Nazionale") return "Nazionale";
  return "Regionale";
}

/**
 * Linea di finanziamento della voce: per i fondi interprofessionali è il fondo
 * stesso (Fondimpresa, FonARCom, ...), perché un'azienda aderisce a un solo
 * fondo; per le altre voci è il programma indicato tra parentesi nel campo
 * "fondo" (FSE+, FESR, ...), oppure il campo "fondo" se non ci sono parentesi.
 */
export function extractLinea(bando: Bando): string {
  if (isFondoInterprofessionale(bando)) return bando.fondo.trim();
  const tra = bando.fondo.match(/\(([^)]+)\)\s*$/);
  if (tra) return tra[1].trim();
  return bando.fondo.trim();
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
  if (isFondoInterprofessionale(bando)) {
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
 * Stato effettivo dei bandi alla data indicata (di default oggi), calcolato
 * dalle date di bandi.json senza bisogno di modificare il file:
 * - le voci con scadenza datata già passata vengono tolte (il giorno della
 *   scadenza la voce è ancora visibile, sparisce dal giorno dopo);
 * - le voci "In apertura" la cui data di apertura è arrivata diventano
 *   "Aperto" (la data di apertura resta per la scheda).
 * Le voci con scadenza non datata ("fino esaurimento risorse") restano.
 */
export function bandiVisibili<T extends Bando>(bandi: T[], oggi: Date = new Date()): T[] {
  const giorno = new Date(oggi);
  giorno.setHours(0, 0, 0, 0);
  return bandi
    .filter((b) => {
      const scadenza = parseApertura(b.scadenza);
      return !scadenza || scadenza >= giorno;
    })
    .map((b) => {
      if (b.stato !== "In apertura") return b;
      const apertura = parseApertura(b.apertura);
      return apertura && apertura <= giorno ? { ...b, stato: "Aperto" } : b;
    });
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
