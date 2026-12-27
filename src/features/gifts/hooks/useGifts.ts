
import { useCallback, useState } from "react";

import {
  sendGift,
} from "../services/gift.service";

import type {
  SendGiftInput,
  SendGiftResponse,
} from "../services/gift.service";

interface UseGiftsReturn {
  isSending: boolean;
  error: string | null;
  success: boolean;
  sendNewGift: (
    input: SendGiftInput
  ) => Promise<SendGiftResponse | null>;
  clearError: () => void;
  resetStatus: () => void;
}

export function useGifts(): UseGiftsReturn {
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const sendNewGift = useCallback(
    async (
      input: SendGiftInput
    ): Promise<SendGiftResponse | null> => {
      setIsSending(true);
      setError(null);
      setSuccess(false);

      try {
        const response = await sendGift(input);

        setSuccess(true);

        return response;
      } catch (err: unknown) {
        const message =
          err instanceof Error
            ? err.message
            : "No fue posible enviar el regalo.";

        setError(message);

        return null;
      } finally {
        setIsSending(false);
      }
    },
    []
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const resetStatus = useCallback(() => {
    setError(null);
    setSuccess(false);
  }, []);

  return {
    isSending,
    error,
    success,
    sendNewGift,
    clearError,
    resetStatus,
  };
}
