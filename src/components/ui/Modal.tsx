
import {
  useEffect,
  type ReactNode,
  type MouseEvent,
} from "react";

import { createPortal } from "react-dom";
import { X } from "lucide-react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children: ReactNode;
  size?: "small" | "medium" | "large";
  showCloseButton?: boolean;
  closeOnOverlayClick?: boolean;
  className?: string;
}

function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  size = "medium",
  showCloseButton = true,
  closeOnOverlayClick = true,
  className = "",
}: ModalProps) {
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleOverlayClick = (
    event: MouseEvent<HTMLDivElement>
  ) => {
    if (
      closeOnOverlayClick &&
      event.target === event.currentTarget
    ) {
      onClose();
    }
  };

  return createPortal(
    <div
      className="ui-modal__overlay"
      onMouseDown={handleOverlayClick}
    >
      <section
        className={[
          "ui-modal",
          `ui-modal--${size}`,
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? "ui-modal-title" : undefined}
        aria-describedby={
          description ? "ui-modal-description" : undefined
        }
      >
        {(title || showCloseButton) && (
          <header className="ui-modal__header">
            <div className="ui-modal__heading">
              {title && (
                <h2 id="ui-modal-title" className="ui-modal__title">
                  {title}
                </h2>
              )}

              {description && (
                <p
                  id="ui-modal-description"
                  className="ui-modal__description"
                >
                  {description}
                </p>
              )}
            </div>

            {showCloseButton && (
              <button
                type="button"
                className="ui-modal__close"
                onClick={onClose}
                aria-label="Cerrar ventana"
              >
                <X size={20} />
              </button>
            )}
          </header>
        )}

        <div className="ui-modal__content">
          {children}
        </div>
      </section>
    </div>,
    document.body
  );
}

export default Modal;
