import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useState } from "react";
import { useAntiBot } from "@/lib/antibot";
import { getServizio } from "@/lib/servizi";
import NotFound from "@/pages/NotFound";

/**
 * Pagina di dettaglio di un servizio: /servizi/:slug
 * I contenuti sono in client/src/lib/servizi.ts.
 */

const inputClass =
  "w-full px-4 py-3 rounded-lg border border-border bg-background text-foreground placeholder-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/50";

export default function Servizio({ params }: { params: { slug: string } }) {
  const servizio = getServizio(params.slug);
  const antiBot = useAntiBot();
  const [formData, setFormData] = useState({ nome: "", email: "", azienda: "", situazione: "" });
  const [consenso, setConsenso] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState(false);

  if (!servizio) return <NotFound />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(false);
    setLoading(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...antiBot.data(),
          type: "servizio",
          nome: formData.nome,
          email: formData.email,
          azienda: formData.azienda,
          servizio: servizio.titolo,
          situazione: formData.situazione,
        }),
      });
      if (!res.ok) throw new Error();
      setSubmitted(true);
      setFormData({ nome: "", email: "", azienda: "", situazione: "" });
      setConsenso(false);
    } catch {
      setSubmitError(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <nav className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          <a href="/#servizi" className="inline-flex items-center gap-2 text-primary hover:text-primary/80 transition-colors">
            <ArrowLeft className="w-5 h-5" />
            <span>Torna ai servizi</span>
          </a>
        </div>
      </nav>

      <main className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto flex flex-wrap gap-10 items-start">
            <div className="flex-[999_1_520px] min-w-0 space-y-8">
              <div className="space-y-3">
                <span className="text-sm font-semibold tracking-wider uppercase text-primary">{servizio.etichetta}</span>
                <h1 className="text-4xl md:text-5xl font-bold text-foreground">{servizio.titolo}</h1>
                <p className="text-lg text-foreground/70 leading-relaxed">{servizio.lead}</p>
              </div>

              <section className="space-y-2">
                <h2 className="text-sm font-semibold tracking-wider uppercase text-foreground/60" style={{ fontFamily: "'Inter', sans-serif" }}>Per chi è</h2>
                <p className="text-base leading-relaxed">{servizio.perChi}</p>
              </section>

              <section className="space-y-2">
                <h2 className="text-sm font-semibold tracking-wider uppercase text-foreground/60" style={{ fontFamily: "'Inter', sans-serif" }}>Cosa ricevi</h2>
                <p className="text-base leading-relaxed">{servizio.consegna}</p>
              </section>

              <section className="space-y-3">
                <h2 className="text-sm font-semibold tracking-wider uppercase text-foreground/60" style={{ fontFamily: "'Inter', sans-serif" }}>Come si svolge</h2>
                <ol className="space-y-3">
                  {servizio.passaggi.map((testo, i) => (
                    <li key={i}>
                      <Card className="p-4 flex flex-row gap-4 items-start bg-card border-border">
                        <span className="shrink-0 w-8 h-8 rounded-full bg-primary/10 text-primary font-semibold text-sm flex items-center justify-center">{i + 1}</span>
                        <p className="text-base leading-relaxed pt-1">{testo}</p>
                      </Card>
                    </li>
                  ))}
                </ol>
                {servizio.approfondimento && (
                  <a href={servizio.approfondimento.href} className="inline-block pt-2">
                    <Button size="lg" variant="outline" className="border-primary text-primary hover:bg-primary/10">
                      {servizio.approfondimento.testo} <ArrowRight className="ml-2 w-4 h-4" />
                    </Button>
                  </a>
                )}
              </section>

              <div className="flex flex-wrap gap-2 items-center">
                <span className="text-sm text-foreground/60 mr-1">Canali:</span>
                {servizio.canali.map((c) => (
                  <span key={c} className="text-xs px-2.5 py-1 rounded-full bg-primary/10 text-foreground/80">{c}</span>
                ))}
              </div>
            </div>

            <section className="flex-[1_1_340px] min-w-0 bg-card rounded-lg border border-border p-6 md:p-8">
              {submitted ? (
                <div className="space-y-3">
                  <h2 className="text-2xl font-bold text-foreground">Richiesta inviata</h2>
                  <p className="text-foreground/70 leading-relaxed">Grazie! Ti rispondo all'indirizzo che hai indicato.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  {antiBot.field}
                  <div className="space-y-2">
                    <h2 className="text-2xl font-bold text-foreground">Parliamone</h2>
                    <p className="text-sm text-foreground/60 leading-relaxed">
                      {servizio.modulo?.intro ?? "Non serve sapere già quale fondo o avviso fa per te: descrivi la situazione, il resto lo vediamo insieme."}
                    </p>
                  </div>
                  <div>
                    <label htmlFor="srv-nome" className="block text-sm font-semibold text-foreground mb-2">Nome e cognome *</label>
                    <input id="srv-nome" type="text" required value={formData.nome} onChange={(e) => setFormData({ ...formData, nome: e.target.value })} className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="srv-email" className="block text-sm font-semibold text-foreground mb-2">Email *</label>
                    <input id="srv-email" type="email" required value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="srv-azienda" className="block text-sm font-semibold text-foreground mb-2">Azienda o ente</label>
                    <input id="srv-azienda" type="text" value={formData.azienda} onChange={(e) => setFormData({ ...formData, azienda: e.target.value })} className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="srv-situazione" className="block text-sm font-semibold text-foreground mb-2">La situazione in due righe *</label>
                    <textarea
                      id="srv-situazione"
                      required
                      rows={4}
                      maxLength={2000}
                      value={formData.situazione}
                      onChange={(e) => setFormData({ ...formData, situazione: e.target.value })}
                      placeholder={servizio.modulo?.esempio ?? "Es. siamo 40 dipendenti, aderiamo a un fondo ma non abbiamo mai usato il conto formazione"}
                      className={`${inputClass} resize-y`}
                    />
                  </div>
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      id="srv-consenso"
                      checked={consenso}
                      onChange={(e) => setConsenso(e.target.checked)}
                      className="mt-1 w-4 h-4 accent-primary cursor-pointer shrink-0"
                      required
                    />
                    <label htmlFor="srv-consenso" className="text-sm text-foreground/60 leading-relaxed cursor-pointer">
                      Ho letto e accetto la{" "}
                      <a href="/privacy-policy" className="text-primary hover:underline font-medium">Privacy Policy</a>{" "}
                      e acconsento al trattamento dei miei dati personali per rispondere alla mia richiesta. *
                    </label>
                  </div>
                  <Button type="submit" size="lg" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground" disabled={!consenso || loading}>
                    {loading ? "Invio in corso..." : "Invia richiesta"}
                  </Button>
                  {submitError && (
                    <p className="text-center text-red-600 text-sm">
                      Si è verificato un errore. Riprova o scrivi a{" "}
                      <a href="mailto:info@mannarella.com" className="underline">info@mannarella.com</a>.
                    </p>
                  )}
                </form>
              )}
            </section>
          </div>
        </div>
      </main>

      <footer className="bg-foreground/5 border-t border-border py-12 mt-20">
        <div className="container mx-auto px-4 text-center text-foreground/60 text-sm">
          <p>&copy; 2026 Giovanni Mannarella. Tutti i diritti riservati.</p>
          <p className="text-foreground/50 text-xs mt-2">
            <a href="/privacy-policy" className="hover:text-primary transition-colors">Privacy Policy</a>
          </p>
        </div>
      </footer>
    </div>
  );
}
