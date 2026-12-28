
import { useCallback, useMemo, useState } from "react";
import type { Gift } from "../../../types/gift.types";
import { getOwnerGifts } from "../services/owner-gift.service";

interface DashboardStatistics {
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
  refresh: (slug: string, ownerToken: string) => Promise<void>;
  clearDashboard: () => void;
  setError: (error: string | null) => void;
}

export function useDashboard(): UseDashboardReturn {
  const [gifts, setGifts] = useState<Gift[]>([]);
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

      // Todavía no existe un sistema de analíticas de visitas.
      totalVisitors: 0,
    };
  }, [gifts]);

  const refresh = useCallback(
    async (slug: string, ownerToken: string) => {
      setIsLoading(true);
      setError(null);

      try {
        const receivedGifts = await getOwnerGifts({
          slug,
          ownerToken,
        });

        setGifts(receivedGifts);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "No fue posible cargar los regalos."
        );
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const clearDashboard = useCallback(() => {
    setGifts([]);
    setError(null);
    setIsLoading(false);
  }, []);

  return {
    gifts,
    statistics,
    isLoading,
    error,
    refresh,
    clearDashboard,
    setError,
  };
}
