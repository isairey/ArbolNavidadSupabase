
import { useId } from "react";

interface ChristmasTreeProps {
  name?: string;
  className?: string;
  showName?: boolean;
}

function ChristmasTree({
  name,
  className = "",
  showName = false,
}: ChristmasTreeProps) {
  const gradientId = `tree-green-${useId().replace(/:/g, "")}`;

  const ornaments = [
    { cx: 150, cy: 125, color: "#C6A45B", radius: 7 },
    { cx: 125, cy: 160, color: "#B94C4C", radius: 6 },
    { cx: 177, cy: 170, color: "#E0C47F", radius: 7 },
    { cx: 105, cy: 205, color: "#E0C47F", radius: 7 },
    { cx: 150, cy: 215, color: "#B94C4C", radius: 7 },
    { cx: 195, cy: 220, color: "#C6A45B", radius: 6 },
    { cx: 85, cy: 260, color: "#B94C4C", radius: 7 },
    { cx: 130, cy: 270, color: "#C6A45B", radius: 7 },
    { cx: 175, cy: 275, color: "#B94C4C", radius: 7 },
    { cx: 215, cy: 265, color: "#E0C47F", radius: 7 },
  ];

  return (
    <div className={`christmas-tree ${className}`.trim()}>
      <svg
        className="christmas-tree__illustration"
        viewBox="0 0 300 370"
        role="img"
        aria-label={`Árbol de Navidad${name ? ` de ${name}` : ""}`}
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient
            id={gradientId}
            x1="0"
            y1="0"
            x2="1"
            y2="1"
          >
            <stop offset="0%" stopColor="#356B4C" />
            <stop offset="100%" stopColor="#193F2B" />
          </linearGradient>
        </defs>

        {/* Estrella */}
        <path
          d="M150 18 L158 39 L180 40 L163 54 L169 76 L150 63 L131 76 L137 54 L120 40 L142 39 Z"
          fill="#C6A45B"
          stroke="#A18445"
          strokeWidth="1.5"
        />

        {/* Copa del árbol */}
        <path
          d="M150 65 L105 145 L125 145 L78 215 L108 215 L55 295 L245 295 L192 215 L222 215 L175 145 L195 145 Z"
          fill={`url(#${gradientId})`}
          stroke="#193F2B"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Detalles de las ramas */}
        <path
          d="M150 80 L125 135 M150 115 L100 205 M150 165 L78 280 M150 165 L220 280"
          stroke="#83AD8B"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.4"
          fill="none"
        />

        {/* Esferas */}
        {ornaments.map((ornament, index) => (
          <circle
            key={index}
            cx={ornament.cx}
            cy={ornament.cy}
            r={ornament.radius}
            fill={ornament.color}
            stroke="#F8F6EF"
            strokeWidth="1"
          />
        ))}

        {/* Reflejos de las esferas */}
        {ornaments.map((ornament, index) => (
          <circle
            key={`highlight-${index}`}
            cx={ornament.cx - 2}
            cy={ornament.cy - 2}
            r="1.8"
            fill="#FFFFFF"
            opacity="0.75"
          />
        ))}

        {/* Tronco */}
        <rect
          x="133"
          y="294"
          width="34"
          height="42"
          rx="3"
          fill="#795438"
        />

        {/* Base */}
        <ellipse
          cx="150"
          cy="340"
          rx="91"
          ry="8"
          fill="#24543A"
          opacity="0.12"
        />
      </svg>

      {showName && name && (
        <p className="christmas-tree__name">{name}</p>
      )}
    </div>
  );
}

export default ChristmasTree;
