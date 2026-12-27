
import { Heart } from "lucide-react";

interface GiftMessageProps {
  message: string;
  senderName?: string | null;
  isAnonymous?: boolean;
  date?: string | null;
  className?: string;
}

function formatDate(value?: string | null): string | null {
  if (!value) return null;

  const parsedDate = new Date(value);

  if (Number.isNaN(parsedDate.getTime())) {
    return null;
  }

  return parsedDate.toLocaleDateString("es-MX", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function GiftMessage({
  message,
  senderName,
  isAnonymous = false,
  date,
  className = "",
}: GiftMessageProps) {
  const author = isAnonymous
    ? "Alguien especial"
    : senderName?.trim() || "Alguien especial";

  const formattedDate = formatDate(date);

  return (
    <article className={`gift-message ${className}`.trim()}>
      <div className="gift-message__header">
        <div className="gift-message__avatar" aria-hidden="true">
          <Heart size={18} />
        </div>

        <div className="gift-message__author">
          <strong>{author}</strong>

          {formattedDate && (
            <time dateTime={date ?? undefined}>
              {formattedDate}
            </time>
          )}
        </div>
      </div>

      <p className="gift-message__text">
        {message}
      </p>

      <div
        className="gift-message__decoration"
        aria-hidden="true"
      >
        Con cariño
      </div>
    </article>
  );
}
