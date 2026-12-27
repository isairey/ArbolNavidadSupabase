
import {
  AlertCircle,
  Building2,
  Clock,
  Copy,
  Lock,
} from "lucide-react";

interface TransferInstructionsProps {
  instructions?: string | null;
  className?: string;
}

function TransferInstructions({
  instructions,
  className = "",
}: TransferInstructionsProps) {
  const handleCopy = async () => {
    if (!instructions || !navigator.clipboard) {
      return;
    }

    try {
      await navigator.clipboard.writeText(instructions);
    } catch {
      // El navegador puede bloquear el acceso al portapapeles.
    }
  };

  return (
    <section
      className={`transfer-instructions ${className}`.trim()}
    >
      <div className="transfer-instructions__header">
        <span className="transfer-instructions__icon">
          <Building2 size={22} />
        </span>

        <div>
          <h3 className="transfer-instructions__title">
            Transferencia bancaria
          </h3>

          <p className="transfer-instructions__subtitle">
            Instrucciones para enviar un regalo económico.
          </p>
        </div>
      </div>

      <div className="transfer-instructions__notice">
        <span className="transfer-instructions__notice-icon">
          <Lock size={19} />
        </span>

        <div>
          <strong>Función en desarrollo</strong>

          <p>
            Las transferencias bancarias todavía no están
            habilitadas. Estamos preparando esta opción para
            ofrecer un proceso seguro.
          </p>
        </div>
      </div>

      {instructions?.trim() && (
        <div className="transfer-instructions__details">
          <div className="transfer-instructions__details-header">
            <h4>Información proporcionada</h4>

            <button
              type="button"
              onClick={handleCopy}
              className="transfer-instructions__copy"
              aria-label="Copiar instrucciones"
              title="Copiar instrucciones"
            >
              <Copy size={16} />
              Copiar
            </button>
          </div>

          <p className="transfer-instructions__text">
            {instructions}
          </p>
        </div>
      )}

      <div className="transfer-instructions__warning">
        <AlertCircle size={17} />

        <p>
          No realices transferencias por esta opción mientras
          permanezca en desarrollo. No se registrarán ni
          confirmarán pagos bancarios desde esta pantalla.
        </p>
      </div>

      <div className="transfer-instructions__footer">
        <Clock size={15} />

        <span>Disponible próximamente</span>
      </div>
    </section>
  );
}

export default TransferInstructions;
