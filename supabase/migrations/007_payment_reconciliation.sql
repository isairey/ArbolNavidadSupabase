
-- =====================================================
-- MI ÁRBOL DE NAVIDAD
-- 007 - Conciliación y protección de pagos
-- =====================================================


-- -----------------------------------------------------
-- 1. TABLA DE CONCILIACIÓN DE PAGOS
-- -----------------------------------------------------

CREATE TABLE public.payment_reconciliations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    payment_id UUID NOT NULL
        REFERENCES public.payments(id)
        ON DELETE RESTRICT,

    tree_id UUID NOT NULL
        REFERENCES public.trees(id)
        ON DELETE RESTRICT,

    gift_id UUID NOT NULL
        REFERENCES public.gifts(id)
        ON DELETE RESTRICT,

    provider_payment_id TEXT NOT NULL,

    amount BIGINT NOT NULL,

    currency VARCHAR(3) NOT NULL DEFAULT 'MXN',

    status VARCHAR(30) NOT NULL DEFAULT 'pending_review',

    refund_id TEXT,

    refund_idempotency_key UUID NOT NULL DEFAULT gen_random_uuid(),

    notes TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT payment_reconciliations_amount_check
        CHECK (amount BETWEEN 1000 AND 100000),

    CONSTRAINT payment_reconciliations_currency_check
        CHECK (currency = 'MXN'),

    CONSTRAINT payment_reconciliations_status_check
        CHECK (
            status IN (
                'pending_review',
                'refund_pending',
                'refunded',
                'refund_failed'
            )
        ),

    CONSTRAINT payment_reconciliations_provider_id_check
        CHECK (length(btrim(provider_payment_id)) > 0),

    CONSTRAINT payment_reconciliations_refund_idempotency_unique
        UNIQUE (refund_idempotency_key)
);


-- -----------------------------------------------------
-- 2. ÍNDICES
-- -----------------------------------------------------

CREATE UNIQUE INDEX idx_payment_reconciliations_provider
ON public.payment_reconciliations(provider_payment_id);

CREATE INDEX idx_payment_reconciliations_payment
ON public.payment_reconciliations(payment_id);

CREATE INDEX idx_payment_reconciliations_tree
ON public.payment_reconciliations(tree_id);

CREATE INDEX idx_payment_reconciliations_gift
ON public.payment_reconciliations(gift_id);

CREATE INDEX idx_payment_reconciliations_status
ON public.payment_reconciliations(status);

CREATE INDEX idx_payment_reconciliations_created
ON public.payment_reconciliations(created_at DESC);


-- -----------------------------------------------------
-- 3. ACTUALIZAR updated_at
-- -----------------------------------------------------

CREATE TRIGGER set_payment_reconciliations_updated_at
BEFORE UPDATE ON public.payment_reconciliations
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();


-- -----------------------------------------------------
-- 4. PROTEGER TABLA DE CONCILIACIÓN
-- -----------------------------------------------------

ALTER TABLE public.payment_reconciliations
ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.payment_reconciliations
FROM PUBLIC, anon, authenticated;

GRANT ALL ON TABLE public.payment_reconciliations
TO service_role;


-- -----------------------------------------------------
-- 5. CORREGIR ACREDITACIÓN TRANSACCIONAL
-- -----------------------------------------------------

-- Nuevo orden de bloqueo:
--
-- 1. Consultar la relación del pago sin bloquear.
-- 2. Bloquear el regalo.
-- 3. Bloquear el pago.
-- 4. Validar nuevamente.
-- 5. Acreditar pago y regalo.
--
-- Esto mantiene el mismo orden de bloqueo utilizado
-- por create_payment_attempt().

CREATE OR REPLACE FUNCTION public.confirm_mercado_pago_payment(
    p_payment_id UUID,
    p_provider_payment_id TEXT
)
RETURNS public.payments
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    selected_payment public.payments;
    selected_gift public.gifts;

    selected_gift_id UUID;
    selected_tree_id UUID;
BEGIN

    -- Validar identificador externo.
    IF p_provider_payment_id IS NULL
       OR pg_catalog.btrim(p_provider_payment_id) = '' THEN

        RAISE EXCEPTION
            'El identificador de Mercado Pago no es válido';
    END IF;


    -- Obtener relación inicial sin bloquear.
    SELECT
        p.gift_id,
        p.tree_id
    INTO
        selected_gift_id,
        selected_tree_id
    FROM public.payments AS p
    WHERE p.id = p_payment_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION
            'El registro del pago no existe';
    END IF;


    -- Bloquear primero el regalo.
    SELECT g.*
    INTO selected_gift
    FROM public.gifts AS g
    WHERE g.id = selected_gift_id
      AND g.tree_id = selected_tree_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION
            'El regalo asociado no existe';
    END IF;


    -- Bloquear después el pago.
    SELECT p.*
    INTO selected_payment
    FROM public.payments AS p
    WHERE p.id = p_payment_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION
            'El registro del pago no existe';
    END IF;


    -- Comprobar que la relación no cambió.
    IF selected_payment.gift_id <> selected_gift_id
       OR selected_payment.tree_id <> selected_tree_id THEN

        RAISE EXCEPTION
            'La relación del pago cambió durante la operación';
    END IF;


    -- Validar método de pago.
    IF selected_payment.payment_method <> 'mercado_pago' THEN
        RAISE EXCEPTION
            'El pago no corresponde a Mercado Pago';
    END IF;


    -- Operación idempotente.
    IF selected_payment.status = 'paid' THEN

        IF selected_payment.provider_payment_id
           IS DISTINCT FROM p_provider_payment_id THEN

            RAISE EXCEPTION
                'El pago ya fue asociado a otra transacción';
        END IF;

        -- Reparar el estado del regalo si una versión
        -- anterior del webhook dejó una operación parcial.
        IF selected_gift.gift_type = 'money'
           AND selected_gift.status = 'pending' THEN

            UPDATE public.gifts
            SET status = 'received'
            WHERE id = selected_gift.id
              AND tree_id = selected_gift.tree_id
              AND status = 'pending';
        END IF;

        RETURN selected_payment;
    END IF;


    -- No acreditar intentos cancelados o finalizados.
    IF selected_payment.status <> 'pending' THEN
        RAISE EXCEPTION
            'El intento de pago ya no está pendiente';
    END IF;


    -- Validar regalo.
    IF selected_gift.gift_type <> 'money' THEN
        RAISE EXCEPTION
            'El regalo no es económico';
    END IF;

    IF selected_gift.status <> 'pending' THEN
        RAISE EXCEPTION
            'El regalo ya no está pendiente';
    END IF;


    -- Acreditar el pago.
    UPDATE public.payments
    SET
        status = 'paid',
        provider_payment_id = p_provider_payment_id,
        verified_at = pg_catalog.now()
    WHERE id = p_payment_id
      AND status = 'pending'
      AND provider_payment_id IS NULL
    RETURNING *
    INTO selected_payment;

    IF NOT FOUND THEN
        RAISE EXCEPTION
            'No fue posible acreditar el pago';
    END IF;


    -- Actualizar el regalo dentro de la misma transacción.
    UPDATE public.gifts
    SET status = 'received'
    WHERE id = selected_gift.id
      AND tree_id = selected_gift.tree_id
      AND status = 'pending';

    IF NOT FOUND THEN
        RAISE EXCEPTION
            'No fue posible actualizar el regalo';
    END IF;


    RETURN selected_payment;

END;
$$;


-- -----------------------------------------------------
-- 6. REGISTRAR PAGOS APROBADOS TARDÍAMENTE
-- -----------------------------------------------------

-- Esta función NO acredita el regalo.
--
-- Registra una transacción aprobada por Mercado Pago
-- cuando el intento interno ya fue cancelado,
-- rechazado, expirado o sustituido por otro.
--
-- El dinero queda pendiente de revisión y devolución.

CREATE OR REPLACE FUNCTION public.register_late_mercado_pago_payment(
    p_payment_id UUID,
    p_provider_payment_id TEXT,
    p_amount_cents BIGINT,
    p_currency TEXT
)
RETURNS public.payment_reconciliations
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    selected_payment public.payments;
    selected_gift public.gifts;

    selected_gift_id UUID;
    selected_tree_id UUID;

    existing_provider_payment UUID;

    reconciliation public.payment_reconciliations;
BEGIN

    -- Validar parámetros.
    IF p_payment_id IS NULL
       OR p_provider_payment_id IS NULL
       OR pg_catalog.btrim(p_provider_payment_id) = '' THEN

        RAISE EXCEPTION
            'Los identificadores del pago no son válidos';
    END IF;

    IF p_amount_cents IS NULL
       OR p_amount_cents < 1000
       OR p_amount_cents > 100000 THEN

        RAISE EXCEPTION
            'El importe no es válido';
    END IF;

    IF p_currency IS DISTINCT FROM 'MXN' THEN
        RAISE EXCEPTION
            'La moneda del pago no es válida';
    END IF;


    -- Obtener relación inicial sin bloquear.
    SELECT
        p.gift_id,
        p.tree_id
    INTO
        selected_gift_id,
        selected_tree_id
    FROM public.payments AS p
    WHERE p.id = p_payment_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION
            'El registro del pago no existe';
    END IF;


    -- Bloquear primero el regalo.
    SELECT g.*
    INTO selected_gift
    FROM public.gifts AS g
    WHERE g.id = selected_gift_id
      AND g.tree_id = selected_tree_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION
            'El regalo asociado no existe';
    END IF;


    -- Bloquear después el pago.
    SELECT p.*
    INTO selected_payment
    FROM public.payments AS p
    WHERE p.id = p_payment_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION
            'El registro del pago no existe';
    END IF;


    -- Revalidar relación.
    IF selected_payment.gift_id <> selected_gift_id
       OR selected_payment.tree_id <> selected_tree_id THEN

        RAISE EXCEPTION
            'La relación del pago cambió durante la operación';
    END IF;


    IF selected_payment.payment_method <> 'mercado_pago' THEN
        RAISE EXCEPTION
            'El pago no corresponde a Mercado Pago';
    END IF;


    -- Verificar importe exacto.
    IF selected_payment.amount <> p_amount_cents THEN
        RAISE EXCEPTION
            'El importe de Mercado Pago no coincide';
    END IF;


    IF selected_gift.gift_type <> 'money' THEN
        RAISE EXCEPTION
            'El regalo no es económico';
    END IF;


    -- Si ya está acreditado con el mismo identificador,
    -- no existe una conciliación pendiente que registrar.
    IF selected_payment.status = 'paid'
       AND selected_payment.provider_payment_id
           = p_provider_payment_id THEN

        RAISE EXCEPTION
            'Esta transacción ya fue acreditada correctamente';
    END IF;


    -- Solo se admiten intentos finalizados o una segunda
    -- transacción aprobada para un intento ya acreditado.
    IF selected_payment.status NOT IN (
        'cancelled',
        'expired',
        'rejected',
        'paid'
    ) THEN

        RAISE EXCEPTION
            'El intento todavía no puede enviarse a conciliación';
    END IF;


    -- Evitar reutilizar un identificador externo
    -- asociado a otro pago interno.
    SELECT p.id
    INTO existing_provider_payment
    FROM public.payments AS p
    WHERE p.provider_payment_id = p_provider_payment_id
      AND p.id <> p_payment_id
    LIMIT 1;

    IF FOUND THEN
        RAISE EXCEPTION
            'La transacción ya está asociada a otro pago';
    END IF;


    -- Registrar sin acreditar el regalo.
    INSERT INTO public.payment_reconciliations (
        payment_id,
        tree_id,
        gift_id,
        provider_payment_id,
        amount,
        currency,
        status
    )
    VALUES (
        selected_payment.id,
        selected_payment.tree_id,
        selected_payment.gift_id,
        p_provider_payment_id,
        p_amount_cents,
        p_currency,
        'pending_review'
    )
    ON CONFLICT (provider_payment_id)
    DO NOTHING
    RETURNING *
    INTO reconciliation;


    -- Si ya existía, comprobar que corresponde
    -- exactamente a la misma transacción interna.
    IF NOT FOUND THEN

        SELECT r.*
        INTO reconciliation
        FROM public.payment_reconciliations AS r
        WHERE r.provider_payment_id = p_provider_payment_id;

        IF NOT FOUND THEN
            RAISE EXCEPTION
                'No fue posible recuperar la conciliación';
        END IF;

        IF reconciliation.payment_id <> selected_payment.id
           OR reconciliation.amount <> p_amount_cents
           OR reconciliation.currency <> p_currency THEN

            RAISE EXCEPTION
                'La transacción ya tiene una conciliación diferente';
        END IF;

    END IF;


    RETURN reconciliation;

END;
$$;


-- -----------------------------------------------------
-- 7. PERMISOS DE FUNCIONES
-- -----------------------------------------------------

REVOKE ALL ON FUNCTION
    public.confirm_mercado_pago_payment(UUID, TEXT)
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION
    public.register_late_mercado_pago_payment(
        UUID,
        TEXT,
        BIGINT,
        TEXT
    )
FROM PUBLIC, anon, authenticated;


GRANT EXECUTE ON FUNCTION
    public.confirm_mercado_pago_payment(UUID, TEXT)
TO service_role;

GRANT EXECUTE ON FUNCTION
    public.register_late_mercado_pago_payment(
        UUID,
        TEXT,
        BIGINT,
        TEXT
    )
TO service_role;


-- =====================================================
-- FIN DE LA MIGRACIÓN 007
-- =====================================================
