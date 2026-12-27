
import {
  Gift,
  Heart,
  Wallet,
  MessageCircle,
  TrendingUp,
} from "lucide-react";

interface GiftsReceivedProps {
  total: number;
  virtualGifts: number;
  moneyGifts: number;
  unreadMessages: number;
  loading?: boolean;
  className?: string;
}

interface SummaryCardProps {
  label: string;
  value: number;
  description: string;
  icon: React.ReactNode;
  accent: "green" | "gold" | "rose" | "blue";
}

function SummaryCard({
  label,
  value,
  description,
  icon,
  accent,
}: SummaryCardProps) {
  return (
    <article
      className={`gifts-received__card gifts-received__card--${accent}`}
    >
      <div className="gifts-received__card-top">
        <span className="gifts-received__card-icon">
          {icon}
        </span>

        <TrendingUp
          size={16}
          className="gifts-received__trend"
        />
      </div>

      <span className="gifts-received__label">
        {label}
      </span>

      <strong className="gifts-received__value">
        {value.toLocaleString("es-MX")}
      </strong>

      <span className="gifts-received__description">
        {description}
      </span>
    </article>
  );
}

function GiftsReceived({
  total,
  virtualGifts,
  moneyGifts,
  unreadMessages,
  loading = false,
  className = "",
}: GiftsReceivedProps) {
  const cards = [
    {
      label: "Total de regalos",
      value: total,
      description: "Regalos registrados",
      icon: <Gift size={22} />,
      accent: "green" as const,
    },
    {
      label: "Regalos virtuales",
      value: virtualGifts,
      description: "Detalles sin costo",
      icon: <Heart size={22} />,
      accent: "rose" as const,
    },
    {
      label: "Regalos económicos",
      value: moneyGifts,
      description: "Modalidad en desarrollo",
      icon: <Wallet size={22} />,
      accent: "gold" as const,
    },
    {
      label: "Mensajes pendientes",
      value: unreadMessages,
      description: "Mensajes por revisar",
      icon: <MessageCircle size={22} />,
      accent: "blue" as const,
    },
  ];

  if (loading) {
    return (
      <div
        className={`gifts-received gifts-received--loading ${className}`}
        aria-label="Cargando resumen de regalos"
      >
        {cards.map((card) => (
          <div
            className="gifts-received__skeleton"
            key={card.label}
          >
            <span />
            <span />
            <span />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={`gifts-received ${className}`}>
      {cards.map((card) => (
        <SummaryCard
          key={card.label}
          label={card.label}
          value={card.value}
          description={card.description}
          icon={card.icon}
          accent={card.accent}
        />
      ))}
    </div>
  );
}

export default GiftsReceived;
