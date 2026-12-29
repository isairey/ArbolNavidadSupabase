
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Gift,
  Heart,
  LockKeyhole,
  Send,
  TreePine,
  Check,
} from "lucide-react";

import Loader from "../../../components/ui/Loader";
import { useTree } from "../../trees/hooks/useTree";
import { getGiftDesigns } from "../../trees/services/tree.service";
import type { GiftDesign } from "../../../types/tree.types";
import { supabase } from "../../../lib/supabase";

function SendGiftPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const {
    tree,
    loading,
    error,
    fetchTree,
  } = useTree();

  const [designs, setDesigns] = useState<GiftDesign[]>([]);
  const [loadingDesigns, setLoadingDesigns] = useState(true);
  const [selectedDesignId, setSelectedDesignId] = useState("");

  const [senderName, setSenderName] = useState("");
  const [message, setMessage] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);

  const [sending, setSending] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // =====================================================
  // CARGAR ÁRBOL
  // =====================================================

  useEffect(() => {
    if (!slug) {
      return;
    }

    void fetchTree(slug).catch(() => {
      // El error se muestra desde el estado del hook.
    });
  }, [slug, fetchTree]);

  // =====================================================
  // CARGAR DISEÑOS
  // =====================================================

  useEffect(() => {
    let active = true;

    const loadDesigns = async () => {
      setLoadingDesigns(true);

      try {
        const availableDesigns = await getGiftDesigns();

        if (!active) return;

        setDesigns(availableDesigns);

        if (availableDesigns.length > 0) {
          setSelectedDesignId(availableDesigns[0].id);
        }
      } catch (err) {
        if (!active) return;

        setSubmitError(
          err instanceof Error
            ? err.message
            : "No fue posible cargar los diseños de regalos."
        );
      } finally {
        if (active) {
          setLoadingDesigns(false);
        }
      }
    };

    void loadDesigns();

    return () => {
      active = false;
    };
  }, []);

  // =====================================================
  // CONFIGURAR IDENTIDAD
  // =====================================================

  useEffect(() => {
    if (!tree) {
      return;
    }

    if (
      !tree.settings.allow_named_gifts &&
      tree.settings.allow_anonymous
    ) {
      setIsAnonymous(true);
    }
  }, [tree]);

  // =====================================================
  // ENVIAR REGALO
  // =====================================================

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);

    if (!slug || !tree) {
      setSubmitError("No fue posible identificar el árbol.");
      return;
    }

    const normalizedMessage = message.trim();
    const normalizedName = senderName.trim();

    if (!selectedDesignId) {
      setSubmitError("Selecciona un diseño para tu regalo.");
      return;
    }

    if (!normalizedMessage || normalizedMessage.length > 1000) {
      setSubmitError(
        "Escribe un mensaje de entre 1 y 1000 caracteres."
      );
      return;
    }

    if (!isAnonymous && !normalizedName) {
      setSubmitError("Escribe tu nombre para identificar tu regalo.");
      return;
    }

    if (
      !tree.settings.allow_virtual_gifts ||
      (isAnonymous && !tree.settings.allow_anonymous) ||
      (!isAnonymous && !tree.settings.allow_named_gifts)
    ) {
      setSubmitError(
        "La configuración de este árbol no permite este tipo de regalo."
      );
      return;
    }

    setSending(true);

    try {
      const { data, error: functionError } =
        await supabase.functions.invoke("send-gift", {
          body: {
            slug,
            giftType: "virtual",
            giftDesignId: selectedDesignId,
            isAnonymous,
            senderName: isAnonymous ? "" : normalizedName,
            message: normalizedMessage,
          },
        });

      if (functionError) {
        throw new Error(
          functionError.message ||
            "No fue posible enviar tu regalo."
        );
      }

      if (!data || data.success !== true) {
        throw new Error(
          data?.error || "El servidor no pudo registrar tu regalo."
        );
      }

      setSuccess(true);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Ocurrió un error al enviar tu regalo."
      );
    } finally {
      setSending(false);
    }
  };

  // =====================================================
  // ESTADOS DE CARGA Y ERROR
  // =====================================================

  if (loading) {
    return (
      <main className="send-gift-page">
        <div className="send-gift-state">
          <Loader />
          <p>Preparando tu regalo...</p>
        </div>
      </main>
    );
  }

  if (error || !tree) {
    return (
      <main className="send-gift-page">
        <div className="send-gift-state">
          <Gift size={42} />
          <h1>No encontramos este árbol</h1>
          <p>
            {error || "El árbol solicitado no está disponible."}
          </p>

          <Link to="/" className="send-gift-back-link">
            <ArrowLeft size={17} />
            Volver al inicio
          </Link>
        </div>
      </main>
    );
  }

  const { tree: treeData, settings } = tree;

  // =====================================================
  // CONFIRMACIÓN
  // =====================================================

  if (success) {
    return (
      <main className="send-gift-page">
        <div className="send-gift-container">
          <div className="send-gift-success">
            <span className="send-gift-success-icon">
              <CheckCircle2 size={42} />
            </span>

            <span className="send-gift-eyebrow">
              Un detalle enviado con cariño
            </span>

            <h1>¡Tu regalo ha sido enviado!</h1>

            <p>
              Tu mensaje ya forma parte del árbol de{" "}
              <strong>{treeData.name}</strong>.
            </p>

            <div className="send-gift-success-message">
              <Heart size={19} />
              <p>{message.trim()}</p>
            </div>

            <button
              type="button"
              className="send-gift-primary-button"
              onClick={() => navigate(`/arbol/${treeData.slug}`)}
            >
              Volver al árbol
            </button>
          </div>
        </div>
      </main>
    );
  }

  // =====================================================
  // REGALOS DESHABILITADOS
  // =====================================================

  if (!settings.allow_virtual_gifts) {
    return (
      <main className="send-gift-page">
        <div className="send-gift-state">
          <Gift size={42} />
          <h1>Los regalos están deshabilitados</h1>
          <p>
            Actualmente este árbol no está recibiendo regalos
            virtuales.
          </p>

          <Link
            to={`/arbol/${treeData.slug}`}
            className="send-gift-back-link"
          >
            <ArrowLeft size={17} />
            Volver al árbol
          </Link>
        </div>
      </main>
    );
  }

  const canSendAnonymously = settings.allow_anonymous;
  const canSendWithName = settings.allow_named_gifts;

  // =====================================================
  // FORMULARIO
  // =====================================================

  return (
    <main className="send-gift-page">
      <div className="send-gift-container">
        <header className="send-gift-header">
          <Link
            to={`/arbol/${treeData.slug}`}
            className="send-gift-back-link"
          >
            <ArrowLeft size={17} />
            Volver al árbol
          </Link>

          <span className="send-gift-brand">
            <TreePine size={19} />
            Mi Árbol de Navidad
          </span>
        </header>

        <section className="send-gift-heading">
          <span className="send-gift-decoration">
            <Gift size={28} />
          </span>

          <span className="send-gift-eyebrow">
            Un detalle especial
          </span>

          <h1>Envía un regalo</h1>

          <p>
            Deja un mensaje lleno de cariño para{" "}
            <strong>{treeData.name}</strong>.
          </p>
        </section>

        <section className="send-gift-card">
          <div className="send-gift-card-heading">
            <div>
              <h2>Elige tu regalo</h2>
              <p>
                Selecciona el diseño que acompañará tu mensaje.
              </p>
            </div>

            <Gift size={23} />
          </div>

          {loadingDesigns ? (
            <div className="send-gift-state">
              <Loader />
              <p>Cargando diseños...</p>
            </div>
          ) : designs.length === 0 ? (
            <div className="send-gift-error" role="alert">
              No hay diseños de regalos disponibles en este momento.
            </div>
          ) : (
            <div className="send-gift-designs">
              {designs.map((design) => {
                const selected = selectedDesignId === design.id;

                return (
                  <button
                    key={design.id}
                    type="button"
                    className={`send-gift-design ${
                      selected ? "is-selected" : ""
                    }`}
                    onClick={() => setSelectedDesignId(design.id)}
                    disabled={sending}
                    aria-pressed={selected}
                  >
                    <span
                      className={`send-gift-design-preview send-gift-design-preview--${
                        design.shape || "square"
                      }`}
                      style={{
                        backgroundColor: design.color || "#24543A",
                        ["--gift-ribbon-color" as string]:
                          design.ribbon || "#C6A45B",
                      }}
                    >
                      {design.image_url ? (
                        <img
                          src={design.image_url}
                          alt={design.name}
                        />
                      ) : (
                        <span className="send-gift-design-ribbon" />
                      )}
                    </span>

                    <span className="send-gift-design-name">
                      {design.name}
                    </span>

                    {design.description && (
                      <span className="send-gift-design-description">
                        {design.description}
                      </span>
                    )}

                    {selected && (
                      <span className="send-gift-design-check">
                        <Check size={15} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          <div className="send-gift-card-heading">
            <div>
              <h2>Tu mensaje navideño</h2>
              <p>Las palabras también son un regalo.</p>
            </div>

            <Heart size={23} />
          </div>

          <form onSubmit={handleSubmit}>
            {(canSendWithName || canSendAnonymously) && (
              <fieldset className="send-gift-identity">
                <legend>¿Cómo quieres aparecer?</legend>

                {canSendWithName && (
                  <label className="send-gift-radio">
                    <input
                      type="radio"
                      name="identity"
                      checked={!isAnonymous}
                      onChange={() => setIsAnonymous(false)}
                      disabled={sending}
                    />
                    <span>
                      <strong>Con mi nombre</strong>
                      <small>
                        El destinatario sabrá quién envió el regalo.
                      </small>
                    </span>
                  </label>
                )}

                {canSendAnonymously && (
                  <label className="send-gift-radio">
                    <input
                      type="radio"
                      name="identity"
                      checked={isAnonymous}
                      onChange={() => setIsAnonymous(true)}
                      disabled={sending}
                    />
                    <span>
                      <strong>De forma anónima</strong>
                      <small>
                        Tu nombre no aparecerá en el regalo.
                      </small>
                    </span>
                  </label>
                )}
              </fieldset>
            )}

            {!isAnonymous && canSendWithName && (
              <div className="send-gift-field">
                <label htmlFor="sender-name">
                  Tu nombre
                </label>

                <input
                  id="sender-name"
                  type="text"
                  value={senderName}
                  onChange={(event) =>
                    setSenderName(event.target.value)
                  }
                  placeholder="¿Quién envía este regalo?"
                  maxLength={100}
                  required
                  disabled={sending}
                />
              </div>
            )}

            <div className="send-gift-field">
              <div className="send-gift-message-label">
                <label htmlFor="gift-message">
                  Tu mensaje
                </label>

                <span>{message.length}/1000</span>
              </div>

              <textarea
                id="gift-message"
                value={message}
                onChange={(event) =>
                  setMessage(event.target.value)
                }
                placeholder="Escribe tus buenos deseos, recuerdos o palabras especiales..."
                rows={6}
                maxLength={1000}
                required
                disabled={sending}
              />
            </div>

            {submitError && (
              <div className="send-gift-error" role="alert">
                {submitError}
              </div>
            )}

            <button
              type="submit"
              className="send-gift-primary-button"
              disabled={
                sending ||
                loadingDesigns ||
                designs.length === 0 ||
                !selectedDesignId
              }
            >
              {sending ? (
                <>
                  <Loader />
                  Enviando regalo...
                </>
              ) : (
                <>
                  <Send size={18} />
                  Enviar regalo virtual
                </>
              )}
            </button>

            <p className="send-gift-privacy">
              <LockKeyhole size={15} />
              Tu información se utiliza únicamente para este regalo.
            </p>
          </form>
        </section>

        {settings.allow_money_gifts && (
          <section className="send-gift-money-notice">
            <div className="send-gift-money-icon">
              <Gift size={21} />
            </div>

            <div>
              <h3>Regalos económicos</h3>
              <p>
                Esta opción estará disponible próximamente.
                Los pagos se encuentran en desarrollo.
              </p>
              <span>En desarrollo</span>
            </div>
          </section>
        )}

        <footer className="send-gift-footer">
          <p>
            Los mejores regalos son los que se dan de corazón.
          </p>
        </footer>
      </div>
    </main>
  );
}

export default SendGiftPage;
