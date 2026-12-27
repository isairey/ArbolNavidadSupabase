
import { useMemo } from "react";
import { Heart, Sparkles } from "lucide-react";

import GiftBox from "./GiftBox";

interface GiftPreviewProps {
  senderName?: string;
  message?: string;
  isAnonymous?: boolean;
  giftColor?: string;
  ribbonColor?: string;
  className?: string;
}

export default function GiftPreview({
  senderName = "",
  message = "",
  isAnonymous = false,
  giftColor = "#24543A",
  ribbonColor = "#C6A45B",
  className = "",
}: GiftPreviewProps) {
  const author = useMemo(() => {
    if (isAnonymous) return "Alguien especial";

    return senderName.trim() || "Tu nombre aparecerá aquí";
  }, [senderName, isAnonymous]);

  const previewMessage = message.trim()
    || "Tu mensaje aparecerá aquí...";

  return (
    <section className={`gift-preview ${className}`.trim()}>
      <div className="gift-preview__heading">
        <Sparkles size={18} />
        <span>Vista previa de tu regalo</span>
      </div>

      <div className="gift-preview__box">
        <GiftBox
          color={giftColor}
          ribbonColor={ribbonColor}
          size={150}
          showSparkles
        />
      </div>

      <div className="gift-preview__card">
        <div className="gift-preview__author">
          <div className="gift-preview__avatar">
            <Heart size={17} />
          </div>

          <div>
            <strong>{author}</strong>
            <span>Te envía un regalo</span>
          </div>
        </div>

        <p className="gift-preview__message">
          “{previewMessage}”
        </p>

        <div className="gift-preview__footer">
          <Sparkles size={14} />
          <span>Hecho con cariño</span>
        </div>
      </div>
    </section>
  );
}
