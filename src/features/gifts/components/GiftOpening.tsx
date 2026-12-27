
import { useState } from "react";
import { Gift, Sparkles } from "lucide-react";

import GiftMessage from "./GiftMessage";

interface GiftOpeningProps {
  message: string;
  senderName?: string | null;
  isAnonymous?: boolean;
  date?: string | null;
  giftColor?: string;
  ribbonColor?: string;
  disabled?: boolean;
  className?: string;
}

export default function GiftOpening({
  message,
  senderName,
  isAnonymous = false,
  date,
  giftColor = "#24543A",
  ribbonColor = "#C6A45B",
  disabled = false,
  className = "",
}: GiftOpeningProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleOpen = () => {
    if (disabled || isOpen) return;
    setIsOpen(true);
  };

  return (
    <section className={`gift-opening ${className}`.trim()}>
      {!isOpen ? (
        <div className="gift-opening__closed">
          <div
            className="gift-opening__sparkles"
            aria-hidden="true"
          >
            <Sparkles color={ribbonColor} size={24} />
          </div>

          <button
            type="button"
            className="gift-opening__button"
            onClick={handleOpen}
            disabled={disabled}
            aria-label="Abrir regalo"
          >
            <svg
              viewBox="0 0 160 150"
              width="180"
              role="img"
              aria-label="Caja de regalo cerrada"
            >
              <ellipse
                cx="80"
                cy="139"
                rx="54"
                ry="7"
                fill="#000"
                opacity=".1"
              />

              <rect
                x="30"
                y="61"
                width="100"
                height="70"
                rx="5"
                fill={giftColor}
              />

              <rect
                x="30"
                y="61"
                width="100"
                height="12"
                fill="#000"
                opacity=".1"
              />

              <rect
                x="70"
                y="61"
                width="20"
                height="70"
                fill={ribbonColor}
              />

              <rect
                x="23"
                y="48"
                width="114"
                height="20"
                rx="4"
                fill={giftColor}
              />

              <rect
                x="70"
                y="48"
                width="20"
                height="20"
                fill={ribbonColor}
              />

              <path
                d="M80 48C54 45 49 24 61 19C72 14 80 34 80 48Z"
                fill={ribbonColor}
              />

              <path
                d="M80 48C106 45 111 24 99 19C88 14 80 34 80 48Z"
                fill={ribbonColor}
              />

              <circle
                cx="80"
                cy="47"
                r="6"
                fill="#E8D39B"
              />
            </svg>
          </button>

          <p className="gift-opening__instruction">
            Tienes un regalo especial
          </p>

          <button
            type="button"
            className="gift-opening__open-link"
            onClick={handleOpen}
            disabled={disabled}
          >
            <Gift size={17} />
            Abrir regalo
          </button>
        </div>
      ) : (
        <div className="gift-opening__revealed">
          <div
            className="gift-opening__celebration"
            aria-hidden="true"
          >
            <Sparkles size={28} color={ribbonColor} />
          </div>

          <h3 className="gift-opening__title">
            ¡Un regalo lleno de cariño!
          </h3>

          <GiftMessage
            message={message}
            senderName={senderName}
            isAnonymous={isAnonymous}
            date={date}
          />
        </div>
      )}
    </section>
  );
}
