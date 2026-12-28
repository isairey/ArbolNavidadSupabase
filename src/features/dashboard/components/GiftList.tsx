
import {
  Gift as GiftIcon,
  Heart,
  UserRound,
  Eye,
  Clock,
  CheckCircle2,
  Wallet,
  Package,
} from "lucide-react";

import type { Gift as GiftType } from "../../../types/gift.types";

interface GiftListProps {
  gifts: GiftType[];
  loading?: boolean;
  onSelect?: (gift: GiftType) => void;
  className?: string;
}

const statusConfig = {
  pending: {
    label: "Pendiente",
    icon: Clock,
    className: "gift-list__status--pending",
  },
  received: {
    label: "Recibido",
    icon: CheckCircle2,
    className: "gift-list__status--received",
  },
  hidden: {
    label: "Oculto",
    icon: Eye,
    className: "gift-list__status--hidden",
  },
  removed: {
    label: "Eliminado",
    icon: Eye,
    className: "gift-list__status--removed",
  },
};

function formatGiftDate(date: string): string {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Fecha no disponible";
  }

  return new Intl.DateTimeFormat("es-MX", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsedDate);
}

function GiftList({
  gifts,
  loading = false,
  onSelect,
  className = "",
}: GiftListProps) {
  if (loading) {
    return (
      <div className={`gift-list gift-list--loading ${className}`}>
        {[1, 2, 3].map((item) => (
          <div className="gift-list__skeleton" key={item}>
            <div className="gift-list__skeleton-icon" />

            <div className="gift-list__skeleton-content">
              <span />
              <span />
              <span />
            </div>
          </div>
        ))}
      </div>
    );
  }

  const visibleGifts = gifts.filter(
    (gift) =>
      gift.status !== "hidden" &&
      gift.status !== "removed"
  );

  if (visibleGifts.length === 0) {
    return (
      <div className={`gift-list__empty ${className}`}>
        <div className="gift-list__empty-icon">
          <GiftIcon size={34} strokeWidth={1.4} />
        </div>

        <h3>Aún no tienes regalos</h3>

        <p>
          Cuando alguien envíe un regalo a tu árbol,
          aparecerá aquí junto con su mensaje.
        </p>
      </div>
    );
  }

  return (
    <div className={`gift-list ${className}`}>
      {visibleGifts.map((gift) => {
        const status =
          statusConfig[
            gift.status as keyof typeof statusConfig
          ] ?? statusConfig.pending;

        const StatusIcon = status.icon;
        const isMoneyGift = gift.gift_type === "money";

        const senderName = gift.is_anonymous
          ? "Alguien especial"
          : gift.sender_name || "Invitado";

        const design = gift.gift_design;

        return (
          <article
            key={gift.id}
            className="gift-list__item"
          >
            <div
              className="gift-list__item-icon"
              style={
                design?.color
                  ? { backgroundColor: design.color }
                  : undefined
              }
              title={design?.name || "Regalo"}
            >
              {isMoneyGift ? (
                <Wallet size={23} />
              ) : (
                <GiftIcon size={23} />
              )}
            </div>

            <div className="gift-list__item-content">
              <div className="gift-list__item-header">
                <div className="gift-list__sender">
                  <h3>{senderName}</h3>

                  {gift.is_anonymous ? (
                    <span className="gift-list__anonymous">
                      <UserRound size={12} />
                      Anónimo
                    </span>
                  ) : (
                    <span className="gift-list__identified">
                      <UserRound size={12} />
                      Identificado
                    </span>
                  )}
                </div>

                <span
                  className={`gift-list__status ${status.className}`}
                >
                  <StatusIcon size={13} />
                  {status.label}
                </span>
              </div>

              <span className="gift-list__type">
                {isMoneyGift
                  ? "Regalo económico"
                  : "Regalo virtual"}
              </span>

              {design && (
                <div className="gift-list__design">
                  <Package size={14} />

                  <span>
                    {design.name}
                  </span>
                </div>
              )}

              {gift.message && (
                <p className="gift-list__message">
                  <Heart size={14} />
                  {gift.message}
                </p>
              )}

              <div className="gift-list__item-footer">
                <span className="gift-list__date">
                  {formatGiftDate(gift.created_at)}
                </span>

                {onSelect && (
                  <button
                    type="button"
                    className="gift-list__view-button"
                    onClick={() => onSelect(gift)}
                    aria-label={`Consultar regalo de ${senderName}`}
                  >
                    Consultar
                    <Eye size={14} />
                  </button>
                )}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export default GiftList;
