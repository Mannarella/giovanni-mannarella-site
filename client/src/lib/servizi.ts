/**
 * Servizi mostrati nella sezione "I Miei Servizi" della home e nelle pagine
 * /servizi/:slug.
 */

export interface Servizio {
  slug: string;
  etichetta: string;
  titolo: string;
  lead: string;
  cosaRicevi: string;
  perChi: string;
  consegna: string;
  passaggi: string[];
  canali: string[];
  /** Pulsante facoltativo sotto i passaggi della pagina di dettaglio. */
  approfondimento?: { testo: string; href: string };
  /** Testi del modulo di contatto, se diversi da quelli predefiniti. */
  modulo?: { intro: string; esempio: string };
}

const CANALI = ["Fondimpresa", "Fondirigenti", "FonARCom", "Fon.Ter", "For.Te", "FSE+", "Erasmus+", "Programmi UE"];

export const SERVIZI: Servizio[] = [
  {
    slug: "analisi-fattibilita",
    etichetta: "Analisi e fattibilità",
    titolo: "Scegliere lo strumento giusto",
    lead: "Analizzo i fabbisogni e verifico quali canali sono davvero accessibili: conto formazione, avvisi di fondi e regioni, call dei programmi europei.",
    cosaRicevi: "Una nota di fattibilità con lo strumento consigliato, l'importo stimato e le scadenze.",
    perChi:
      "Aziende, enti e organizzazioni che hanno un progetto formativo o di sviluppo da finanziare e non sanno quale strumento usare né quanto possono ottenere: conto formazione del fondo interprofessionale, avvisi regionali, call europee come Erasmus+.",
    consegna:
      "Una nota di fattibilità che indica lo strumento consigliato, l'importo che si può ragionevolmente ottenere, le scadenze e i documenti da preparare.",
    passaggi: [
      "Un colloquio per capire obiettivi, organizzazione e requisiti di partecipazione.",
      "La verifica degli strumenti accessibili: conto formazione, avvisi aperti o in apertura, call europee in calendario.",
      "La consegna della nota di fattibilità con la strada consigliata e il calendario.",
    ],
    canali: CANALI,
  },
  {
    slug: "soggetto-attuatore",
    etichetta: "Soggetto attuatore",
    titolo: "Trovare il soggetto attuatore",
    lead: "Se il piano richiede un ente attuatore e la tua azienda non ne ha uno, lo individuo nel mio network di enti accreditati.",
    cosaRicevi: "Un ente accreditato che accoglie il piano proposto e ne cura la realizzazione.",
    perChi:
      "Aziende che entrano per la prima volta nel circuito della formazione finanziata e non hanno un ente di riferimento, quando il piano ha bisogno di un soggetto attuatore.",
    consegna:
      "L'abbinamento con un ente accreditato del mio network, disponibile ad accogliere il piano che propongo, e il raccordo tra azienda ed ente in fase di progettazione.",
    passaggi: [
      "Verifica dei requisiti che l'avviso chiede al soggetto attuatore.",
      "Individuazione nel network dell'ente più adatto e primo contatto tra le parti.",
      "Progettazione del piano condivisa con l'ente, che ne cura la realizzazione.",
    ],
    canali: ["Fondi interprofessionali", "FSE+"],
  },
  {
    slug: "progettazione",
    etichetta: "Progettazione",
    titolo: "Progettare e presentare la proposta",
    lead: "Scrivo il piano o il progetto secondo le regole dell'avviso o della call e lo porto fino all'invio.",
    cosaRicevi: "La proposta completa, con budget e allegati, pronta per l'invio.",
    perChi:
      "Chi ha individuato l'avviso o la call e deve presentare la proposta entro la scadenza, senza distogliere personale interno.",
    consegna:
      "La proposta completa: analisi dei fabbisogni, progettazione delle attività, budget e documentazione richiesta. Per i fondi interprofessionali comprende la condivisione con le parti sociali, per i programmi europei il supporto nella definizione del partenariato.",
    passaggi: [
      "Analisi dei fabbisogni con i referenti dell'organizzazione.",
      "Scrittura del formulario e del budget secondo il manuale dell'avviso o la guida del programma.",
      "Raccolta degli allegati e invio sulla piattaforma dell'ente finanziatore.",
    ],
    canali: CANALI,
  },
  {
    slug: "finanza-agevolata",
    etichetta: "Finanza agevolata",
    titolo: "Progetti di finanza agevolata",
    lead: "Preparo la domanda di agevolazione per investimenti e progetti d'impresa: verifica dei requisiti, piano degli investimenti e business plan secondo il bando.",
    cosaRicevi: "La domanda completa, con business plan e piano degli investimenti, pronta per l'invio.",
    perChi:
      "Imprese e aspiranti imprenditori che vogliono finanziare un investimento, l'avvio di un'attività o un progetto di sviluppo con incentivi nazionali o regionali, come quelli gestiti da Invitalia.",
    consegna:
      "La verifica di ammissibilità sull'incentivo più adatto, il piano degli investimenti e il business plan redatti secondo le regole del bando, la domanda caricata sulla piattaforma del soggetto gestore.",
    passaggi: [
      "Analisi del progetto d'impresa e verifica dei requisiti di accesso agli incentivi disponibili.",
      "Redazione del business plan e del piano degli investimenti secondo lo schema del bando.",
      "Compilazione e invio della domanda sulla piattaforma del soggetto gestore.",
    ],
    canali: ["Invitalia", "MIMIT", "Bandi regionali"],
  },
  {
    slug: "gestione-rendicontazione",
    etichetta: "Rendicontazione",
    titolo: "Gestire e rendicontare",
    lead: "Accompagno l'attuazione del progetto approvato e preparo il rendiconto in modo che regga le verifiche dell'ente finanziatore.",
    cosaRicevi: "Il rendiconto o la relazione finale, con la documentazione ordinata secondo le regole del finanziatore.",
    perChi: "Chi ha un piano o un progetto approvato e deve portarlo a chiusura senza decurtazioni in sede di verifica.",
    consegna:
      "Il rendiconto o la relazione finale, con registri, giustificativi e documentazione di supporto ordinati secondo le regole del fondo, dell'avviso o del programma.",
    passaggi: [
      "Impostazione di calendari, registri e documenti di avvio delle attività.",
      "Gestione delle variazioni e monitoraggio della spesa durante l'attuazione.",
      "Rendicontazione finale e supporto in caso di verifica o controllo.",
    ],
    canali: CANALI,
  },
  {
    slug: "progettista-enti",
    etichetta: "Per enti e consulenti",
    titolo: "Progettista esterno per enti",
    lead: "Affianco enti di formazione e società di consulenza con competenza progettuale specialistica su fondi interprofessionali, avvisi regionali e programmi europei.",
    cosaRicevi: "Un piano o un progetto completo, costruito sulle regole dell'avviso e sui fabbisogni dei vostri clienti.",
    perChi:
      "Enti di formazione e società di consulenza che vogliono presentare piani e progetti solidi su avvisi specifici, avvalendosi di un professionista qualificato.",
    consegna:
      "Analisi dei fabbisogni, progettazione delle attività e budget, costruiti insieme a voi e coerenti con il manuale dell'avviso o la guida del programma. Ogni piano è oggetto di un incarico specifico.",
    passaggi: [
      "Un primo confronto sull'avviso, sul cliente e sugli obiettivi del progetto.",
      "Definizione dell'incarico: attività, tempi e documentazione necessaria.",
      "Progettazione e, se serve, caricamento sulle piattaforme dei fondi e degli enti finanziatori e supporto nella rendicontazione.",
    ],
    canali: ["Fondimpresa", "FonARCom", "Fon.Ter", "For.Te", "FSE+", "Erasmus+"],
    approfondimento: { testo: "Hai già visto come lavoro?", href: "/collaborazioni" },
    modulo: {
      intro: "Raccontami l'avviso e il cliente: ti rispondo con una prima valutazione.",
      esempio: "Es. avviso Fondimpresa per un'azienda metalmeccanica di 30 dipendenti, scadenza a marzo",
    },
  },
];

/** Servizi mostrati nella griglia della home, nell'ordine di visualizzazione. */
export const SERVIZI_HOME = ["analisi-fattibilita", "soggetto-attuatore", "progettazione", "finanza-agevolata", "gestione-rendicontazione"];

/** Servizio presentato nella fascia dedicata agli enti, sotto la griglia. */
export const SERVIZIO_ENTI = "progettista-enti";

export const INTRO_SERVIZI =
  "Seguo l'intero ciclo dei progetti finanziati, dai fondi interprofessionali agli avvisi regionali, dai programmi europei agli incentivi per le imprese: individuo con te lo strumento, scrivo la proposta e ti accompagno fino alla rendicontazione. Puoi affidarmi tutto il percorso o una sola fase.";

export function getServizio(slug: string): Servizio | undefined {
  return SERVIZI.find((s) => s.slug === slug);
}
