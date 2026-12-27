
import { LoaderCircle } from "lucide-react";

interface LoaderProps {
  text?: string;
  size?: "small" | "medium" | "large";
  fullScreen?: boolean;
  className?: string;
}

function Loader({
  text = "Cargando...",
  size = "medium",
  fullScreen = false,
  className = "",
}: LoaderProps) {
  const loaderClasses = [
    "ui-loader",
    `ui-loader--${size}`,
    fullScreen ? "ui-loader--fullscreen" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const iconSizes = {
    small: 18,
    medium: 28,
    large: 40,
  };

  return (
    <div
      className={loaderClasses}
      role="status"
      aria-live="polite"
    >
      <LoaderCircle
        className="ui-loader__icon"
        size={iconSizes[size]}
        aria-hidden="true"
      />

      {text && (
        <span className="ui-loader__text">
          {text}
        </span>
      )}

      <span className="sr-only">Cargando contenido</span>
    </div>
  );
}

export default Loader;
