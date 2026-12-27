
import {
  Gift,
  Heart,
  Users,
  Coins,
  TrendingUp,
} from "lucide-react";

interface TreeStatisticsProps {
  totalGifts: number;
  virtualGifts: number;
  moneyGifts: number;
  totalVisitors: number;
  loading?: boolean;
  className?: string;
}

interface StatisticCard {
  label: string;
  value: number;
  icon: typeof Gift;
  description: string;
  className: string;
}

function TreeStatistics({
  totalGifts,
  virtualGifts,
  moneyGifts,
  totalVisitors,
  loading = false,
  className = "",
}: TreeStatisticsProps) {
  const safeTotal = Math.max(0, totalGifts);
  const safeVirtual = Math.max(0, virtualGifts);
  const safeMoney = Math.max(0, moneyGifts);
  const safeVisitors = Math.max(0, totalVisitors);

  const statistics: StatisticCard[] = [
    {
      label: "Regalos recibidos",
      value: safeTotal,
      icon: Gift,
      description: "Total de regalos",
      className: "tree-statistics__card--gifts",
    },
    {
      label: "Regalos virtuales",
      value: safeVirtual,
      icon: Heart,
      description: "Regalos gratuitos",
      className: "tree-statistics__card--virtual",
    },
    {
      label: "Regalos económicos",
      value: safeMoney,
      icon: Coins,
      description: "Aportaciones registradas",
      className: "tree-statistics__card--money",
    },
    {
      label: "Participantes",
      value: safeVisitors,
      icon: Users,
      description: "Personas que han participado",
      className: "tree-statistics__card--visitors",
    },
  ];

  if (loading) {
    return (
      <section
        className={`tree-statistics ${className}`.trim()}
        aria-label="Estadísticas del árbol"
      >
        <div className="tree-statistics__loading">
          <span className="tree-statistics__spinner" />
          <p>Cargando estadísticas...</p>
        </div>
      </section>
    );
  }

  return (
    <section
      className={`tree-statistics ${className}`.trim()}
    >
      <div className="tree-statistics__header">
        <div>
          <h3 className="tree-statistics__title">
            Estadísticas de tu árbol
          </h3>

          <p className="tree-statistics__subtitle">
            Conoce cómo está creciendo la participación.
          </p>
        </div>

        <span className="tree-statistics__header-icon">
          <TrendingUp size={22} />
        </span>
      </div>

      <div className="tree-statistics__grid">
        {statistics.map((statistic) => {
          const Icon = statistic.icon;

          return (
            <article
              key={statistic.label}
              className={`tree-statistics__card ${statistic.className}`}
            >
              <div className="tree-statistics__card-top">
                <span className="tree-statistics__icon">
                  <Icon size={22} />
                </span>

                <span className="tree-statistics__label">
                  {statistic.label}
                </span>
              </div>

              <strong className="tree-statistics__value">
                {statistic.value.toLocaleString("es-MX")}
              </strong>

              <span className="tree-statistics__description">
                {statistic.description}
              </span>
            </article>
          );
        })}
      </div>

      {safeTotal === 0 && (
        <div className="tree-statistics__empty">
          <Heart size={17} />

          <p>
            Todavía no hay regalos registrados. Comparte tu árbol
            para comenzar a recibirlos.
          </p>
        </div>
      )}
    </section>
  );
}

export default TreeStatistics;
