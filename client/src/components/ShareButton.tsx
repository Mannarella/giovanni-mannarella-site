import { useState } from "react";
import { Share2, Linkedin, Twitter, Facebook, Mail, Check, Link as LinkIcon } from "lucide-react";
import { newsSlug } from "@/lib/newsSlug";

const SITE_URL = "https://www.mannarella.com";

/** Indirizzo dell'articolo sul sito: è questo che si condivide, non la fonte esterna. */
export function articleUrl(news: { title: string }): string {
  return `${SITE_URL}/archivio-news?news=${newsSlug(news)}`;
}

interface ShareButtonProps {
  news: {
    title: string;
    description: string;
    entity: string;
  };
  /** "icon": solo icona (schede della home); "label": icona con la scritta "Condividi". */
  variant?: "icon" | "label";
  /** Lato su cui si apre il menu quando la condivisione nativa non è disponibile. */
  menuPosition?: "below" | "above";
}

export default function ShareButton({ news, variant = "icon", menuPosition = "below" }: ShareButtonProps) {
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [shareConfirmation, setShareConfirmation] = useState<string | null>(null);
  const url = articleUrl(news);

  const showConfirmation = (message: string) => {
    setShareConfirmation(message);
    setTimeout(() => setShareConfirmation(null), 2000);
  };

  const openPopup = (shareUrl: string) => window.open(shareUrl, "_blank", "width=600,height=500");

  const options = [
    {
      label: "LinkedIn",
      icon: Linkedin,
      run: () => openPopup(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`),
    },
    {
      label: "X / Twitter",
      icon: Twitter,
      run: () =>
        openPopup(`https://twitter.com/intent/tweet?text=${encodeURIComponent(news.title)}&url=${encodeURIComponent(url)}`),
    },
    {
      label: "Facebook",
      icon: Facebook,
      run: () => openPopup(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`),
    },
    {
      label: "Email",
      icon: Mail,
      run: () => {
        const body = `${news.title}\n\n${news.description}\n\nLeggi l'articolo: ${url}`;
        window.location.href = `mailto:?subject=${encodeURIComponent(news.title)}&body=${encodeURIComponent(body)}`;
      },
    },
    {
      label: "Copia link",
      icon: LinkIcon,
      run: async () => {
        try {
          await navigator.clipboard.writeText(url);
          showConfirmation("Link copiato");
        } catch {
          window.prompt("Copia il link dell'articolo:", url);
        }
      },
    },
  ];

  const handleClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // Su smartphone apre il pannello di condivisione del sistema (WhatsApp, LinkedIn, ecc.)
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title: news.title, text: news.description, url });
        return;
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
      }
    }
    setShowShareMenu((v) => !v);
  };

  const menuPlacement = menuPosition === "above" ? "bottom-12" : "top-12";

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleClick}
        className={
          variant === "label"
            ? "inline-flex items-center gap-2 text-sm text-foreground/60 hover:text-foreground font-medium transition-colors min-h-11"
            : "p-2 hover:bg-primary/10 rounded-lg transition-colors"
        }
        title="Condividi l'articolo"
        aria-label="Condividi l'articolo"
      >
        <Share2 className={variant === "label" ? "w-4 h-4" : "w-5 h-5 text-primary"} />
        {variant === "label" && <span>Condividi</span>}
      </button>
      {showShareMenu && (
        <div className={`absolute ${menuPlacement} right-0 bg-background border border-border rounded-lg shadow-lg p-2 z-10 min-w-max`}>
          {options.map(({ label, icon: Icon, run }) => (
            <button
              key={label}
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                run();
                setShowShareMenu(false);
              }}
              className="flex items-center gap-2 px-4 py-2 hover:bg-muted rounded-lg transition-colors text-foreground text-sm w-full text-left"
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      )}
      {shareConfirmation && (
        <div className={`absolute ${menuPlacement} right-0 bg-primary text-primary-foreground px-4 py-2 rounded-lg shadow-lg text-sm flex items-center gap-2 z-20 whitespace-nowrap`}>
          <Check className="w-4 h-4" />
          <span>{shareConfirmation}</span>
        </div>
      )}
    </div>
  );
}
