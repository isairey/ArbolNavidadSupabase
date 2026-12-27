
import type {
  Payment,
  PaymentStatus,
} from "../hooks/usePayments";

export interface CreatePaymentRequest {
  giftId: string;
  amount: number;
}

export interface CreatePaymentResponse {
  success: boolean;
  payment: Payment | null;
  message: string;
}

export interface PaymentDetails {
  id: string;
  giftId: string;
  amount: number;
  currency: "MXN";
  status: PaymentStatus;
  createdAt: string;
  updatedAt: string;
}

const PAYMENTS_ENABLED = false;

const MIN_AMOUNT = 10;
const MAX_AMOUNT = 1000;

function validatePaymentInput(
  input: CreatePaymentRequest
): void {
  if (!input.giftId?.trim()) {
    throw new Error(
      "El identificador del regalo no es válido."
    );
  }

  if (
    !Number.isFinite(input.amount) ||
    input.amount < MIN_AMOUNT ||
    input.amount > MAX_AMOUNT
  ) {
    throw new Error(
      "El importe debe estar entre $10 y $1,000 MXN."
    );
  }
}

/**
 * Crea una solicitud de pago.
 *
 * Esta operación permanecerá deshabilitada hasta configurar
 * el proveedor de pagos y su validación mediante Edge Functions.
 */
export async function createPayment(
  input: CreatePaymentRequest
): Promise<CreatePaymentResponse> {
  validatePaymentInput(input);

  if (!PAYMENTS_ENABLED) {
    return {
      success: false,
      payment: null,
      message:
        "Los pagos económicos están en desarrollo. Todavía no es posible realizar cobros.",
    };
  }

  throw new Error(
    "La integración del proveedor de pagos todavía no está implementada."
  );
}

/**
 * Consulta el estado de un pago.
 *
 * La consulta se realizará desde el servidor cuando se habiliten
 * los pagos. El cliente nunca será la fuente de verdad del estado.
 */
export async function getPaymentStatus(
  _paymentId: string
): Promise<PaymentStatus> {
  throw new Error(
    "La consulta de pagos estará disponible próximamente."
  );
}

/**
 * Consulta los detalles de un pago.
 */
export async function getPaymentDetails(
  _paymentId: string
): Promise<PaymentDetails | null> {
  throw new Error(
    "La consulta de detalles de pago está en desarrollo."
  );
}

/**
 * Cancela un intento de pago pendiente.
 *
 * La cancelación real deberá realizarse y validarse en el servidor
 * para evitar que existan dos intentos activos para un mismo regalo.
 */
export async function cancelPayment(
  _paymentId: string
): Promise<boolean> {
  throw new Error(
    "La cancelación de pagos estará disponible próximamente."
  );
}

/**
 * Indica si la integración de pagos está habilitada.
 */
export function arePaymentsEnabled(): boolean {
  return PAYMENTS_ENABLED;
}
