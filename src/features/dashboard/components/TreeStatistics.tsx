
import {
  Gift,
  Wallet,
  Users,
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

interface StatisticCardProps {
  icon: typeof Gift;
  label: string;
  value: number;
  description: string;
}

function StatisticCard({
  icon: Icon,
  label,
  value,
  description,
}: StatisticCardProps) {
  return (
    <article className="tree-statistics__card">
      <div className="tree-statistics__card-header">
        <span className="tree-statistics__icon">
          <Icon size={21} />
        </span>

        <TrendingUp
          size={17}
          className="tree-statistics__trend"
          aria-hidden="true"
        />
      </div>

      <div className="tree-statistics__content">
        <p className="tree-statistics__label">{label}</p>

        <strong className="tree-statistics__value">
          {value.toLocaleString("es-MX")}
        </strong>

        <span className="tree-statistics__description">
          {description}
        </span>
      </div>
    </article>
  );
}

function StatisticsSkeleton() {
  return (
    <div
      className="tree-statistics__grid"
      aria-label="Cargando estadísticas"
      aria-busy="true"
    >
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="tree-statistics__card tree-statistics__card--loading"
        >
          <div className="tree-statistics__skeleton-icon" />

          <div className="tree-statistics__skeleton-label" />

          <div className="tree-statistics__skeleton-value" />

          <div className="tree-statistics__skeleton-description" />
        </div>
      ))}
    </div>
  );
}

export default function TreeStatistics({
  totalGifts,
  virtualGifts,
  moneyGifts,
  totalVisitors,
  loading = false,
  className = "",
}: TreeStatisticsProps) {
  if (loading) {
    return (
      <section
        className={`tree-statistics ${className}`.trim()}
      >
        <StatisticsSkeleton />
      </section>
    );
  }

  const statistics: StatisticCardProps[] = [
    {
      icon: Gift,
      label: "Regalos recibidos",
      value: totalGifts,
      description: "Total de regalos en tu árbol",
    },
    {
      icon: Gift,
      label: "Regalos virtuales",
      value: virtualGifts,
      description: "Regalos digitales gratuitos",
    },
    {
      icon: Wallet,
      label: "Regalos económicos",
      value: moneyGifts,
      description: "Aportaciones registradas",
    },
    {
      icon: Users,
      label: "Visitantes",
      value: totalVisitors,
      description: "Personas que han visitado tu árbol",
    },
  ];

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
            Consulta la actividad y los regalos que has recibido.
          </p>
        </div>
      </div>

      <div className="tree-statistics__grid">
        {statistics.map((statistic) => (
          <StatisticCard
            key={statistic.label}
            {...statistic}
          />
        ))}
      </div>
    </section>
  );
}

