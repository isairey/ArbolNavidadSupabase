
import {
  Gift,
  Heart,
  MessageCircle,
  Coins,
  Sparkles,
} from "lucide-react";

interface GiftsReceivedProps {
  total: number;
  virtualGifts: number;
  moneyGifts: number;
  unreadMessages?: number;
  loading?: boolean;
  className?: string;
}

function GiftsReceived({
  total,
  virtualGifts,
  moneyGifts,
  unreadMessages = 0,
  loading = false,
  className = "",
}: GiftsReceivedProps) {
  const safeTotal = Math.max(0, total);
  const safeVirtual = Math.max(0, virtualGifts);
  const safeMoney = Math.max(0, moneyGifts);
  const safeUnread = Math.max(0, unreadMessages);

  const statistics = [
    {
      label: "Total de regalos",
      value: safeTotal,
      icon: Gift,
      className: "gifts-received__card--total",
    },
    {
      label: "Regalos virtuales",
      value: safeVirtual,
      icon: Sparkles,
      className: "gifts-received__card--virtual",
    },
    {
      label: "Regalos económicos",
      value: safeMoney,
      icon: Coins,
      className: "gifts-received__card--money",
    },
    {
      label: "Mensajes nuevos",
      value: safeUnread,
      icon: MessageCircle,
      className: "gifts-received__card--messages",
    },
  ];

  if (loading) {
    return (
      <section
        className={`gifts-received ${className}`.trim()}
        aria-label="Resumen de regalos"
      >
        <div className="gifts-received__loading">
          <span className="gifts-received__spinner" />
          <p>Calculando tus regalos...</p>
        </div>
      </section>
    );
  }

  return (
    <section
      className={`gifts-received ${className}`.trim()}
    >
      <div className="gifts-received__header">
        <div>
          <h3 className="gifts-received__title">
            Tus regalos
          </h3>

          <p className="gifts-received__subtitle">
            Un resumen de los detalles que has recibido.
          </p>
        </div>

        <span className="gifts-received__decoration">
          <Heart size={22} />
        </span>
      </div>

      <div className="gifts-received__grid">
        {statistics.map((statistic) => {
          const Icon = statistic.icon;

          return (
            <article
              key={statistic.label}
              className={`gifts-received__card ${statistic.className}`}
            >
              <span className="gifts-received__card-icon">
                <Icon size={22} />
              </span>

              <div className="gifts-received__card-content">
                <span className="gifts-received__card-value">
                  {statistic.value.toLocaleString("es-MX")}
                </span>

                <span className="gifts-received__card-label">
                  {statistic.label}
                </span>
              </div>
            </article>
          );
        })}
      </div>

      {safeTotal === 0 && (
        <div className="gifts-received__empty">
          <Sparkles size={17} />

          <p>
            Cuando recibas tu primer regalo, aparecerá reflejado
            en este resumen.
          </p>
        </div>
      )}
    </section>
  );
}

export default GiftsReceived;
