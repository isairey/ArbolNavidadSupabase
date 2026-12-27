
import { useState } from "react";
import {
  Check,
  Copy,
  Facebook,
  Link as LinkIcon,
  MessageCircle,
  Share2,
} from "lucide-react";

import QRCode from "./QRCode";

interface ShareTreeProps {
  url: string;
  treeName?: string;
  showQRCode?: boolean;
  className?: string;
}

function ShareTree({
  url,
  treeName = "Mi Árbol de Navidad",
  showQRCode = true,
  className = "",
}: ShareTreeProps) {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const normalizedUrl = url.trim();

  const shareMessage = `¡Te invito a visitar ${treeName}! Entra y déjame un regalo navideño: ${normalizedUrl}`;

  const handleCopy = async () => {
    if (!normalizedUrl) return;

    setError(null);

    try {
      await navigator.clipboard.writeText(normalizedUrl);

      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 2500);
    } catch {
      setError(
        "No fue posible copiar el enlace. Inténtalo nuevamente."
      );
    }
  };

  const handleNativeShare = async () => {
    if (!normalizedUrl) return;

    setError(null);

    if (!navigator.share) {
      await handleCopy();
      return;
    }

    try {
      await navigator.share({
        title: treeName,
        text: `¡Visita ${treeName}!`,
        url: normalizedUrl,
      });
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        return;
      }

      setError("No fue posible abrir las opciones para compartir.");
    }
  };

  const openWhatsApp = () => {
    if (!normalizedUrl) return;

    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
      shareMessage
    )}`;

    window.open(
      whatsappUrl,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const openFacebook = () => {
    if (!normalizedUrl) return;

    const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
      normalizedUrl
    )}`;

    window.open(
      facebookUrl,
      "_blank",
      "noopener,noreferrer"
    );
  };

  if (!normalizedUrl) {
    return (
      <div
        className={`share-tree share-tree--empty ${className}`.trim()}
      >
        <LinkIcon size={28} />

        <p>El enlace de tu árbol todavía no está disponible.</p>
      </div>
    );
  }

  return (
    <section className={`share-tree ${className}`.trim()}>
      <div className="share-tree__header">
        <span className="share-tree__header-icon">
          <Share2 size={21} />
        </span>

        <div>
          <h3 className="share-tree__title">
            Comparte tu árbol
          </h3>

          <p className="share-tree__description">
            Invita a tus familiares y amigos a celebrar contigo.
          </p>
        </div>
      </div>

      <div className="share-tree__link-container">
        <div className="share-tree__link">
          <LinkIcon size={17} />

          <span title={normalizedUrl}>
            {normalizedUrl}
          </span>
        </div>

        <button
          type="button"
          className={`share-tree__copy ${
            copied ? "share-tree__copy--success" : ""
          }`}
          onClick={handleCopy}
          aria-label="Copiar enlace del árbol"
        >
          {copied ? (
            <>
              <Check size={17} />
              Copiado
            </>
          ) : (
            <>
              <Copy size={17} />
              Copiar
            </>
          )}
        </button>
      </div>

      {error && (
        <p className="share-tree__error" role="alert">
          {error}
        </p>
      )}

      <div className="share-tree__social">
        <button
          type="button"
          className="share-tree__social-button share-tree__social-button--whatsapp"
          onClick={openWhatsApp}
        >
          <MessageCircle size={19} />
          WhatsApp
        </button>

        <button
          type="button"
          className="share-tree__social-button share-tree__social-button--facebook"
          onClick={openFacebook}
        >
          <Facebook size={19} />
          Facebook
        </button>

        <button
          type="button"
          className="share-tree__social-button share-tree__social-button--native"
          onClick={handleNativeShare}
        >
          <Share2 size={19} />
          Compartir
        </button>
      </div>

      {showQRCode && (
        <div className="share-tree__qr">
          <QRCode
            value={normalizedUrl}
            title="Código QR de tu árbol"
            description="Tus invitados pueden escanearlo para visitar tu árbol."
            size={220}
          />
        </div>
      )}

      <p className="share-tree__footer">
        <span>🎄</span>
        Cada persona que reciba este enlace podrá visitar tu árbol.
      </p>
    </section>
  );
}

export default ShareTree;
