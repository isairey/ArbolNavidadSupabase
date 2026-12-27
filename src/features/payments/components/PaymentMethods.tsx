
import {
  Building2,
  CreditCard,
  Lock,
  Wallet,
} from "lucide-react";

interface PaymentMethodsProps {
  selectedMethod?: string;
  onChange?: (method: string) => void;
  disabled?: boolean;
  className?: string;
}

interface PaymentMethod {
  id: string;
  name: string;
  description: string;
  icon: typeof CreditCard;
}

const PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: "card",
    name: "Tarjeta bancaria",
    description: "Crédito o débito",
    icon: CreditCard,
  },
  {
    id: "transfer",
    name: "Transferencia bancaria",
    description: "Transferencia desde tu banco",
    icon: Building2,
  },
  {
    id: "wallet",
    name: "Billetera digital",
    description: "Pago mediante plataforma digital",
    icon: Wallet,
  },
];

function PaymentMethods({
  selectedMethod,
  onChange,
  disabled = true,
  className = "",
}: PaymentMethodsProps) {
  const isUnavailable = disabled || true;

  return (
    <section
      className={`payment-methods ${className}`.trim()}
    >
      <div className="payment-methods__header">
        <div>
          <h3 className="payment-methods__title">
            Métodos de pago
          </h3>

          <p className="payment-methods__subtitle">
            Próximamente podrás elegir cómo enviar tu regalo.
          </p>
        </div>

        <span className="payment-methods__status">
          <Lock size={13} />
          En desarrollo
        </span>
      </div>

      <div className="payment-methods__list">
        {PAYMENT_METHODS.map((method) => {
          const Icon = method.icon;
          const isSelected = selectedMethod === method.id;

          return (
            <button
              key={method.id}
              type="button"
              disabled={isUnavailable}
              aria-pressed={isSelected}
              className={`payment-methods__option ${
                isSelected
                  ? "payment-methods__option--selected"
                  : ""
              } payment-methods__option--disabled`}
              onClick={() => onChange?.(method.id)}
            >
              <span className="payment-methods__icon">
                <Icon size={23} strokeWidth={1.7} />
              </span>

              <span className="payment-methods__info">
                <span className="payment-methods__name">
                  {method.name}
                </span>

                <span className="payment-methods__description">
                  {method.description}
                </span>
              </span>

              <span className="payment-methods__badge">
                Próximamente
              </span>
            </button>
          );
        })}
      </div>

      <p className="payment-methods__notice">
        Los métodos de pago se habilitarán cuando termine la
        configuración de la plataforma. Actualmente no es posible
        realizar pagos.
      </p>
    </section>
  );
}

export default PaymentMethods;
