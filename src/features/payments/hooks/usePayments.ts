
import { useCallback, useState } from "react";

export type PaymentStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "cancelled"
  | "development";

export interface Payment {
  id: string;
  giftId: string;
  amount: number;
  currency: "MXN";
  status: PaymentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePaymentInput {
  giftId: string;
  amount: number;
}

interface UsePaymentsReturn {
  payments: Payment[];
  isProcessing: boolean;
  error: string | null;
  isAvailable: boolean;
  createPayment: (
    input: CreatePaymentInput
  ) => Promise<Payment | null>;
  getPayment: (paymentId: string) => Payment | undefined;
  clearError: () => void;
  resetPayments: () => void;
}

const PAYMENTS_ENABLED = false;

const MIN_AMOUNT = 10;
const MAX_AMOUNT = 1000;

export function usePayments(): UsePaymentsReturn {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createPayment = useCallback(
    async (
      input: CreatePaymentInput
    ): Promise<Payment | null> => {
      setError(null);

      if (!PAYMENTS_ENABLED) {
        setError(
          "Los pagos económicos están en desarrollo y todavía no están disponibles."
        );

        return null;
      }

      if (!input.giftId?.trim()) {
        setError("El identificador del regalo no es válido.");
        return null;
      }

      if (
        !Number.isFinite(input.amount) ||
        input.amount < MIN_AMOUNT ||
        input.amount > MAX_AMOUNT
      ) {
        setError(
          "El importe debe estar entre $10 y $1,000 MXN."
        );

        return null;
      }

      setIsProcessing(true);

      try {
        // La integración de pagos se implementará posteriormente.
        // No se deben crear pagos desde el cliente.

        setError(
          "La integración de pagos todavía no está configurada."
        );

        return null;
      } finally {
        setIsProcessing(false);
      }
    },
    []
  );

  const getPayment = useCallback(
    (paymentId: string) => {
      return payments.find(
        (payment) => payment.id === paymentId
      );
    },
    [payments]
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const resetPayments = useCallback(() => {
    setPayments([]);
    setError(null);
    setIsProcessing(false);
  }, []);

  return {
    payments,
    isProcessing,
    error,
    isAvailable: PAYMENTS_ENABLED,
    createPayment,
    getPayment,
    clearError,
    resetPayments,
  };
}
