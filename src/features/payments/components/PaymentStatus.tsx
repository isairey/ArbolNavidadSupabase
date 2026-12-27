
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Lock,
  XCircle,
} from "lucide-react";

export type PaymentStatusType =
  | "pending"
  | "approved"
  | "rejected"
  | "cancelled"
  | "development";

interface PaymentStatusProps {
  status: PaymentStatusType;
  message?: string;
  className?: string;
}

interface StatusConfiguration {
  title: string;
  description: string;
  icon: typeof Clock;
  className: string;
}

const STATUS_CONFIG: Record<
  PaymentStatusType,
  StatusConfiguration
> = {
  pending: {
    title: "Pago pendiente",
    description:
      "Estamos esperando la confirmación del pago.",
    icon: Clock,
    className: "payment-status--pending",
  },
  approved: {
    title: "Pago aprobado",
    description:
      "El pago fue confirmado correctamente.",
    icon: CheckCircle2,
    className: "payment-status--approved",
  },
  rejected: {
    title: "Pago rechazado",
    description:
      "No fue posible confirmar el pago.",
    icon: XCircle,
    className: "payment-status--rejected",
  },
  cancelled: {
    title: "Pago cancelado",
    description:
      "Este intento de pago fue cancelado.",
    icon: AlertCircle,
    className: "payment-status--cancelled",
  },
  development: {
    title: "Pagos en desarrollo",
    description:
      "Los pagos económicos todavía no están habilitados.",
    icon: Lock,
    className: "payment-status--development",
  },
};

function PaymentStatus({
  status,
  message,
  className = "",
}: PaymentStatusProps) {
  const configuration = STATUS_CONFIG[status];
  const Icon = configuration.icon;

  return (
    <div
      className={`payment-status ${configuration.className} ${className}`.trim()}
      role="status"
      aria-live="polite"
    >
      <span className="payment-status__icon">
        <Icon size={23} strokeWidth={1.8} />
      </span>

      <div className="payment-status__content">
        <h3 className="payment-status__title">
          {configuration.title}
        </h3>

        <p className="payment-status__description">
          {message || configuration.description}
        </p>
      </div>
    </div>
  );
}

export default PaymentStatus;
