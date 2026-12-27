
import { useState } from "react";
import {
  Download,
  ExternalLink,
  QrCode as QrCodeIcon,
} from "lucide-react";

interface QRCodeProps {
  value: string;
  size?: number;
  title?: string;
  description?: string;
  className?: string;
}

function QRCode({
  value,
  size = 220,
  title = "Comparte tu árbol",
  description = "Escanea este código QR para visitar el árbol navideño.",
  className = "",
}: QRCodeProps) {
  const [hasError, setHasError] = useState(false);

  const normalizedValue = value.trim();

  const qrImageUrl = normalizedValue
    ? `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(
        normalizedValue
      )}&format=png&margin=12`
    : "";

  const handleDownload = async () => {
    if (!qrImageUrl) return;

    try {
      const response = await fetch(qrImageUrl);

      if (!response.ok) {
        throw new Error("No fue posible descargar el código QR.");
      }

      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = "mi-arbol-navidad-qr.png";

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(objectUrl);
    } catch {
      window.open(qrImageUrl, "_blank", "noopener,noreferrer");
    }
  };

  if (!normalizedValue) {
    return (
      <div
        className={`qr-code qr-code--empty ${className}`.trim()}
      >
        <QrCodeIcon size={40} />

        <p>Agrega un enlace para generar tu código QR.</p>
      </div>
    );
  }

  return (
    <section className={`qr-code ${className}`.trim()}>
      <div className="qr-code__header">
        <div>
          <h3 className="qr-code__title">{title}</h3>

          <p className="qr-code__description">
            {description}
          </p>
        </div>
      </div>

      <div className="qr-code__image-container">
        {!hasError ? (
          <img
            src={qrImageUrl}
            alt={`Código QR para acceder a ${normalizedValue}`}
            width={size}
            height={size}
            className="qr-code__image"
            onError={() => setHasError(true)}
          />
        ) : (
          <div className="qr-code__error">
            <QrCodeIcon size={40} />

            <p>No fue posible cargar el código QR.</p>
          </div>
        )}
      </div>

      <div className="qr-code__actions">
        <button
          type="button"
          className="qr-code__download"
          onClick={handleDownload}
          disabled={hasError}
        >
          <Download size={17} />
          Descargar QR
        </button>

        <a
          href={normalizedValue}
          target="_blank"
          rel="noopener noreferrer"
          className="qr-code__open"
        >
          <ExternalLink size={16} />
          Abrir enlace
        </a>
      </div>

      <p className="qr-code__footer">
        Comparte el código QR con familiares y amigos.
      </p>
    </section>
  );
}

export default QRCode;
