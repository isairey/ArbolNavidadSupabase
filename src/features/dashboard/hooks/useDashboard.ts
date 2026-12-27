
import { useCallback, useMemo, useState } from "react";
import type { Gift } from "../../../types/gift.types";

export interface DashboardStatistics {
  totalGifts: number;
  virtualGifts: number;
  moneyGifts: number;
  anonymousGifts: number;
  identifiedGifts: number;
  totalVisitors: number;
}

interface UseDashboardReturn {
  gifts: Gift[];
  statistics: DashboardStatistics;
  isLoading: boolean;
  error: string | null;
  setGifts: (gifts: Gift[]) => void;
  refresh: () => Promise<void>;
  clearDashboard: () => void;
  setError: (message: string | null) => void;
}

const INITIAL_STATISTICS: DashboardStatistics = {
  totalGifts: 0,
  virtualGifts: 0,
  moneyGifts: 0,
  anonymousGifts: 0,
  identifiedGifts: 0,
  totalVisitors: 0,
};

export function useDashboard(): UseDashboardReturn {
  const [gifts, setGiftsState] = useState<Gift[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const statistics = useMemo<DashboardStatistics>(() => {
    const visibleGifts = gifts.filter(
      (gift) =>
        gift.status !== "hidden" &&
        gift.status !== "removed"
    );

    return {
      totalGifts: visibleGifts.length,

      virtualGifts: visibleGifts.filter(
        (gift) => gift.gift_type === "virtual"
      ).length,

      moneyGifts: visibleGifts.filter(
        (gift) => gift.gift_type === "money"
      ).length,

      anonymousGifts: visibleGifts.filter(
        (gift) => gift.is_anonymous
      ).length,

      identifiedGifts: visibleGifts.filter(
        (gift) => !gift.is_anonymous
      ).length,

      // Se actualizará cuando exista un servicio real
      // de analítica de visitas.
      totalVisitors: 0,
    };
  }, [gifts]);

  const setGifts = useCallback((newGifts: Gift[]) => {
    setGiftsState(newGifts);
    setError(null);
  }, []);

  const refresh = useCallback(async () => {
    setIsLoading(false);
    setError(
      "La consulta de regalos del propietario todavía no está disponible."
    );
  }, []);

  const clearDashboard = useCallback(() => {
    setGiftsState([]);
    setIsLoading(false);
    setError(null);
  }, []);

  return {
    gifts,
    statistics,
    isLoading,
    error,
    setGifts,
    refresh,
    clearDashboard,
    setError,
  };
}
