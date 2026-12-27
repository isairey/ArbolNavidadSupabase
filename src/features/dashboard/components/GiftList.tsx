
import {
  Gift,
  Heart,
  MessageCircle,
  UserRound,
  UserRoundX,
} from "lucide-react";

import type { Gift as GiftType } from "../../../types/gift.types";

interface GiftListProps {
  gifts: GiftType[];
  loading?: boolean;
  onSelect?: (gift: GiftType) => void;
  className?: string;
}

function formatGiftDate(date: string): string {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Fecha no disponible";
  }

  return new Intl.DateTimeFormat("es-MX", {
    day: "numeric",
    month: "short",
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
      <div className={`gift-list ${className}`.trim()}>
        <div className="gift-list__loading">
          <span className="gift-list__spinner" />
          <p>Cargando regalos...</p>
        </div>
      </div>
    );
  }

  return (
    <section className={`gift-list ${className}`.trim()}>
      <div className="gift-list__header">
        <div>
          <h3 className="gift-list__title">
            Regalos recibidos
          </h3>

          <p className="gift-list__subtitle">
            Mensajes y detalles de las personas que han visitado tu árbol.
          </p>
        </div>

        <span className="gift-list__count">
          {gifts.length} {gifts.length === 1 ? "regalo" : "regalos"}
        </span>
      </div>

      {gifts.length === 0 ? (
        <div className="gift-list__empty">
          <span className="gift-list__empty-icon">
            <Gift size={34} />
          </span>

          <h4>Aún no tienes regalos</h4>

          <p>
            Cuando tus familiares y amigos envíen regalos,
            aparecerán aquí.
          </p>
        </div>
      ) : (
        <div className="gift-list__items">
          {gifts.map((gift) => {
            const isAnonymous = gift.is_anonymous;

            return (
              <article
                key={gift.id}
                className={`gift-list__item ${
                  onSelect ? "gift-list__item--interactive" : ""
                }`}
                onClick={() => onSelect?.(gift)}
                onKeyDown={(event) => {
                  if (
                    onSelect &&
                    (event.key === "Enter" || event.key === " ")
                  ) {
                    event.preventDefault();
                    onSelect(gift);
                  }
                }}
                tabIndex={onSelect ? 0 : undefined}
                role={onSelect ? "button" : undefined}
              >
                <div className="gift-list__item-icon">
                  <Gift size={23} />
                </div>

                <div className="gift-list__item-content">
                  <div className="gift-list__item-header">
                    <div className="gift-list__sender">
                      {isAnonymous ? (
                        <UserRoundX size={16} />
                      ) : (
                        <UserRound size={16} />
                      )}

                      <strong>
                        {isAnonymous
                          ? "Alguien especial"
                          : gift.sender_name || "Invitado"}
                      </strong>
                    </div>

                    <time
                      className="gift-list__date"
                      dateTime={gift.created_at}
                    >
                      {formatGiftDate(gift.created_at)}
                    </time>
                  </div>

                  {gift.message && (
                    <p className="gift-list__message">
                      <MessageCircle size={15} />
                      {gift.message}
                    </p>
                  )}

                  <div className="gift-list__metadata">
                    <span
                      className={`gift-list__type gift-list__type--${gift.gift_type}`}
                    >
                      {gift.gift_type === "virtual"
                        ? "Regalo virtual"
                        : "Regalo económico"}
                    </span>

                    <span className="gift-list__status">
                      <Heart size={13} />
                      {gift.status}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default GiftList;
