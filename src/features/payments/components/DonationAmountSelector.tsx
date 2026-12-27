
import { useState } from "react";
import { Coins, Lock, Sparkles } from "lucide-react";

interface DonationAmountSelectorProps {
  value?: number;
  onChange?: (amount: number) => void;
  disabled?: boolean;
  className?: string;
}

const PRESET_AMOUNTS = [50, 100, 150, 200, 300, 500];

const MIN_AMOUNT = 10;
const MAX_AMOUNT = 1000;

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

function DonationAmountSelector({
  value,
  onChange,
  disabled = false,
  className = "",
}: DonationAmountSelectorProps) {
  const [customAmount, setCustomAmount] = useState("");

  const isValidCustomAmount =
    customAmount.trim() !== "" &&
    Number.isFinite(Number(customAmount)) &&
    Number(customAmount) >= MIN_AMOUNT &&
    Number(customAmount) <= MAX_AMOUNT;

  const selectedAmount = value ?? 100;

  const handlePresetChange = (amount: number) => {
    if (disabled) return;

    setCustomAmount("");
    onChange?.(amount);
  };

  const handleCustomChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const input = event.target.value;

    if (!/^\d*\.?\d{0,2}$/.test(input)) {
      return;
    }

    setCustomAmount(input);

    const amount = Number(input);

    if (
      input.trim() !== "" &&
      Number.isFinite(amount) &&
      amount >= MIN_AMOUNT &&
      amount <= MAX_AMOUNT
    ) {
      onChange?.(amount);
    }
  };

  return (
    <section
      className={`donation-amount-selector ${className}`.trim()}
    >
      <div className="donation-amount-selector__header">
        <div className="donation-amount-selector__heading">
          <span className="donation-amount-selector__icon">
            <Coins size={21} />
          </span>

          <div>
            <h3 className="donation-amount-selector__title">
              Elige el importe de tu regalo
            </h3>

            <p className="donation-amount-selector__subtitle">
              Selecciona una cantidad en pesos mexicanos.
            </p>
          </div>
        </div>

        <span className="donation-amount-selector__status">
          <Lock size={13} />
          En desarrollo
        </span>
      </div>

      <div className="donation-amount-selector__presets">
        {PRESET_AMOUNTS.map((amount) => (
          <button
            key={amount}
            type="button"
            disabled={disabled}
            className={`donation-amount-selector__preset ${
              selectedAmount === amount && !customAmount
                ? "donation-amount-selector__preset--selected"
                : ""
            }`}
            onClick={() => handlePresetChange(amount)}
          >
            {formatCurrency(amount)}
          </button>
        ))}
      </div>

      <div className="donation-amount-selector__custom">
        <label
          htmlFor="custom-donation-amount"
          className="donation-amount-selector__label"
        >
          O escribe otro importe
        </label>

        <div className="donation-amount-selector__input-wrapper">
          <span className="donation-amount-selector__currency">
            $
          </span>

          <input
            id="custom-donation-amount"
            type="text"
            inputMode="decimal"
            placeholder="Cantidad en MXN"
            value={customAmount}
            onChange={handleCustomChange}
            disabled={disabled}
            aria-describedby="donation-amount-help"
          />

          <span className="donation-amount-selector__currency-code">
            MXN
          </span>
        </div>

        <p
          id="donation-amount-help"
          className="donation-amount-selector__help"
        >
          Importe permitido: $10.00 a $1,000.00 MXN.
        </p>

        {customAmount && !isValidCustomAmount && (
          <p
            className="donation-amount-selector__error"
            role="alert"
          >
            Ingresa una cantidad válida dentro del rango permitido.
          </p>
        )}
      </div>

      <div className="donation-amount-selector__notice">
        <Sparkles size={17} />

        <p>
          Los regalos económicos estarán disponibles próximamente.
          Por ahora puedes explorar esta opción, pero no se realizarán
          cobros ni se crearán solicitudes de pago.
        </p>
      </div>
    </section>
  );
}

export default DonationAmountSelector;
