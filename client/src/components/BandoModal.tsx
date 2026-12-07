import { useEffect, useState } from "react";
import { X, Download, ExternalLink, MessageCircle, Link2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Bando, aperturaLabel, scadenzaLabel, extractTipologia, openInSizedWindow, bandoUrl } from "@/lib/bandi";

interface Props {
  bando: Bando | null;
  onClose: () => void;
  /** Apre il popup di richiesta contatto per il bando */
  onContact: (bando: Bando) => void;
}

/** Campi descrittivi facoltativi, nell'ordine in cui compaiono nella scheda */
const SEZIONI: { key: keyof Bando; label: string }[] = [
  { key: "sintesi", label: "In sintesi" },
  { key: "destinatari", label: "Destinatari" },
  { key: "dotazione", label: "Dotazione finanziaria" },
  { key: "contributo", label: "Contributo" },
  { key: "presentazione", label: "Modalità di presentazione" },
];

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function dati(bando: Bando): { label: string; value: string }[] {
  return [
    { label: "Ente / Fondo", value: bando.fondo },
    { label: "Tipologia", value: extractTipologia(bando) },
    { label: "Apertura", value: aperturaLabel(bando) },
    { label: "Scadenza", value: scadenzaLabel(bando) },
  ];
}

export default function BandoModal({ bando, onClose, onContact }: Props) {
  const [copiato, setCopiato] = useState(false);

  useEffect(() => setCopiato(false), [bando]);

  const handleCopyLink = async () => {
    if (!bando) return;
    const url = bandoUrl(bando);
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      window.prompt("Copia il link della scheda:", url);
    }
    setCopiato(true);
    setTimeout(() => setCopiato(false), 2000);
  };

  // Chiudi con ESC
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  // Blocca lo scroll della pagina sotto la scheda
  useEffect(() => {
    document.body.style.overflow = bando ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [bando]);

  if (!bando) return null;

  const sezioni = SEZIONI.filter((s) => (bando[s.key] as string | undefined)?.trim());

  const handleDownloadPdf = () => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    const origin = window.location.origin;
    const oggi = new Date().toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" });
    const righe = dati(bando)
      .map((d) => `<tr><th>${escapeHtml(d.label)}</th><td>${escapeHtml(d.value)}</td></tr>`)
      .join("");
    const blocchi = sezioni
      .map((s) => `<h2>${escapeHtml(s.label)}</h2><p>${escapeHtml(bando[s.key] as string)}</p>`)
      .join("");

    printWindow.document.write(`<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="UTF-8">
  <title>${escapeHtml(bando.fondo)} – ${escapeHtml(bando.titolo)}</title>
  <style>
    body { font-family: 'Helvetica Neue', Arial, sans-serif; max-width: 720px; margin: 32px auto; padding: 0 20px; color: #1a1a1a; line-height: 1.6; font-size: 12pt; }
    header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #c8643c; padding-bottom: 12px; margin-bottom: 24px; }
    header img { height: 48px; }
    header span { font-size: 10pt; color: #666; text-align: right; }
    .kicker { font-size: 10pt; text-transform: uppercase; letter-spacing: 0.08em; color: #c8643c; font-weight: bold; margin: 0 0 4px; }
    h1 { font-size: 20pt; line-height: 1.25; margin: 0 0 20px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
    th, td { text-align: left; padding: 7px 10px; border-bottom: 1px solid #e3e3e3; vertical-align: top; }
    th { width: 34%; color: #555; font-weight: 600; }
    h2 { font-size: 13pt; margin: 20px 0 6px; }
    p { margin: 0 0 10px; }
    .link { margin-top: 24px; font-size: 11pt; word-break: break-all; }
    footer { margin-top: 32px; padding-top: 12px; border-top: 1px solid #ddd; font-size: 10pt; color: #555; }
    @media print { body { margin: 0 auto; } @page { margin: 18mm; } }
  </style>
</head>
<body>
  <header>
    <img src="${origin}/images/logo.png" alt="Giovanni Mannarella">
    <span>Scheda riepilogativa<br>aggiornata al ${oggi}</span>
  </header>
  <p class="kicker">${escapeHtml(bando.fondo)}</p>
  <h1>${escapeHtml(bando.titolo)}</h1>
  <table>${righe}</table>
  ${blocchi}
  <p class="link"><strong>Pagina ufficiale:</strong> ${escapeHtml(bando.link)}<br><strong>Scheda online:</strong> ${escapeHtml(bandoUrl(bando))}</p>
  <footer>
    Scheda informativa a cura di Giovanni Mannarella – Progettazione e consulenza sulla formazione finanziata.
    Fanno fede l'avviso e la documentazione pubblicati dall'ente. Per informazioni: info@mannarella.com – ${origin.replace(/^https?:\/\//, "")}
  </footer>
  <script>
    window.onload = function () { setTimeout(function () { window.print(); }, 200); };
  <\/script>
</body>
</html>`);
    printWindow.document.close();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="dialog" aria-modal="true">
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* Scheda */}
      <div className="relative w-full max-w-2xl max-h-[90vh] bg-background rounded-xl shadow-2xl flex flex-col border border-border overflow-hidden">
        {/* Header con logo */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-border bg-card shrink-0">
          <img src="/images/logo.png" alt="Giovanni Mannarella" className="h-11 w-auto" />
          <div className="flex items-center gap-1">
            <button
              onClick={handleCopyLink}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-foreground/70 hover:text-foreground hover:bg-muted font-medium transition-colors"
              title="Copia il link di questa scheda"
            >
              {copiato ? <Check className="w-4 h-4 text-primary" /> : <Link2 className="w-4 h-4" />}
              <span className="hidden sm:inline">{copiato ? "Link copiato" : "Copia link"}</span>
            </button>
            <button
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-foreground/70 hover:text-foreground hover:bg-muted font-medium transition-colors"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Scarica PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-muted transition-colors text-foreground/60 hover:text-foreground"
              aria-label="Chiudi"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Corpo */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          <div>
            <p className="text-xs font-semibold text-primary uppercase tracking-wide mb-1">{bando.fondo}</p>
            <h2 className="text-xl font-bold text-foreground leading-snug">{bando.titolo}</h2>
          </div>

          <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-3 p-4 rounded-lg bg-muted/50 border border-border">
            {dati(bando).map((d) => (
              <div key={d.label}>
                <dt className="text-xs font-semibold text-foreground/50 uppercase tracking-wide">{d.label}</dt>
                <dd className="text-foreground font-medium">{d.value}</dd>
              </div>
            ))}
          </dl>

          {sezioni.length > 0 ? (
            <div className="space-y-5">
              {sezioni.map((s) => (
                <div key={s.key}>
                  <h3 className="text-base font-bold text-foreground mb-1">{s.label}</h3>
                  <p className="text-foreground/80 leading-relaxed">{bando[s.key] as string}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-foreground/60">
              Requisiti, massimali e modalità di presentazione sono riportati nella documentazione ufficiale dell'avviso.
            </p>
          )}

          <p className="text-xs text-foreground/50">
            Scheda informativa a cura di Giovanni Mannarella. Fanno fede l'avviso e la documentazione pubblicati dall'ente.
          </p>
        </div>

        {/* Azioni */}
        <div className="shrink-0 px-6 py-4 border-t border-border bg-card flex flex-col sm:flex-row gap-3 sm:justify-end">
          <Button
            variant="outline"
            onClick={() => openInSizedWindow(bando.link)}
            className="text-foreground border-border hover:bg-muted"
          >
            <ExternalLink className="w-4 h-4 mr-2" />
            Vedi la pagina ufficiale
          </Button>
          <Button
            onClick={() => onContact(bando)}
            className="bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            <MessageCircle className="w-4 h-4 mr-2" />
            Contattami
          </Button>
        </div>
      </div>
    </div>
  );
}
