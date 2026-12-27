
export type PaymentStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "cancelled"
  | "expired";

export type PaymentProvider =
  | "mercado_pago"
  | "bank_transfer";

export type PaymentMethod =
  | "credit_card"
  | "debit_card"
  | "bank_transfer"
  | "digital_wallet";

export type PaymentCurrency = "MXN";

export interface Payment {
  id: string;
  gift_id: string;
  tree_id: string;
  provider: PaymentProvider;
  method: PaymentMethod | null;
  amount: number;
  currency: PaymentCurrency;
  status: PaymentStatus;
  provider_payment_id: string | null;
  checkout_url: string | null;
  expires_at: string | null;
  approved_at: string | null;
  cancelled_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreatePaymentInput {
  gift_id: string;
  amount: number;
  provider: PaymentProvider;
  method?: PaymentMethod;
}

export interface CreatePaymentResponse {
  success: boolean;
  payment: Payment | null;
  checkout_url: string | null;
  message: string;
}

export interface PaymentStatusResponse {
  success: boolean;
  payment_id: string;
  status: PaymentStatus;
  message?: string;
}

export interface CancelPaymentInput {
  payment_id: string;
}

export interface CancelPaymentResponse {
  success: boolean;
  payment_id: string;
  status: "cancelled";
  message: string;
}

export interface PaymentWebhookEvent {
  provider: PaymentProvider;
  event_id: string;
  provider_payment_id: string;
  received_at: string;
}

export interface PaymentLimits {
  minimum: number;
  maximum: number;
  currency: PaymentCurrency;
}

export const PAYMENT_LIMITS: PaymentLimits = {
  minimum: 10,
  maximum: 1000,
  currency: "MXN",
};

export const PAYMENT_FEATURES = {
  enabled: false,
  providerConfigured: false,
  checkoutAvailable: false,
  bankTransferAvailable: false,
} as const;

export function isValidPaymentAmount(
  amount: number
): boolean {
  return (
    Number.isFinite(amount) &&
    amount >= PAYMENT_LIMITS.minimum &&
    amount <= PAYMENT_LIMITS.maximum
  );
}

export function isFinalPaymentStatus(
  status: PaymentStatus
): boolean {
  return (
    status === "approved" ||
    status === "rejected" ||
    status === "cancelled" ||
    status === "expired"
  );
}
