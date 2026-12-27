
-- =====================================================
-- MI ÁRBOL DE NAVIDAD
-- 006 - Refuerzo de seguridad de pagos
-- =====================================================

-- -----------------------------------------------------
-- 1. ACTUALIZAR ESTADOS DE PAGOS
-- -----------------------------------------------------

-- La migración 003 creó una restricción CHECK
-- automática llamada payments_status_check.

ALTER TABLE public.payments
DROP CONSTRAINT IF EXISTS payments_status_check;

ALTER TABLE public.payments
ADD CONSTRAINT payments_status_check
CHECK (
    status IN (
        'pending',
        'paid',
        'rejected',
        'expired',
        'refunded',
        'cancelled'
    )
);


-- -----------------------------------------------------
-- 2. VALIDAR IMPORTE DE LOS PAGOS
-- -----------------------------------------------------

ALTER TABLE public.payments
ADD CONSTRAINT payments_amount_range_check
CHECK (
    amount BETWEEN 1000 AND 100000
);


-- -----------------------------------------------------
-- 3. COMPROBAR PAGOS PENDIENTES DUPLICADOS
-- -----------------------------------------------------

-- No cancelamos automáticamente pagos existentes.
-- Si hay duplicados, deben revisarse antes de continuar,
-- porque podrían existir enlaces de pago todavía activos.

DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM public.payments
        WHERE status = 'pending'
        GROUP BY gift_id
        HAVING COUNT(*) > 1
    ) THEN
        RAISE EXCEPTION
            'Existen regalos con varios pagos pendientes. Deben revisarse antes de aplicar la migración 006.';
    END IF;
END;
$$;


-- -----------------------------------------------------
-- 4. UN SOLO PAGO PENDIENTE POR REGALO
-- -----------------------------------------------------

CREATE UNIQUE INDEX idx_payments_one_pending_per_gift
ON public.payments(gift_id)
WHERE status = 'pending';


-- -----------------------------------------------------
-- 5. FUNCIÓN PARA CREAR O SUSTITUIR UN INTENTO
-- -----------------------------------------------------

CREATE OR REPLACE FUNCTION public.create_payment_attempt(
    p_tree_id UUID,
    p_gift_id UUID,
    p_payment_method TEXT,
    p_amount_cents BIGINT
)
RETURNS public.payments
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    selected_tree_status TEXT;
    money_allowed BOOLEAN;

    selected_gift public.gifts;
    existing_paid_payment UUID;

    created_payment public.payments;
BEGIN

    -- Validar importe.
    IF p_amount_cents IS NULL
       OR p_amount_cents < 1000
       OR p_amount_cents > 100000 THEN

        RAISE EXCEPTION
            'El importe debe estar entre $10 y $1,000 MXN';
    END IF;


    -- Validar método de pago.
    IF p_payment_method NOT IN (
        'mercado_pago',
        'bank_transfer'
    ) THEN

        RAISE EXCEPTION
            'Método de pago no válido';
    END IF;


    -- Bloquear el árbol para evitar cambios
    -- concurrentes durante la operación.
    SELECT t.status
    INTO selected_tree_status
    FROM public.trees AS t
    WHERE t.id = p_tree_id
    FOR SHARE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'El árbol no existe';
    END IF;

    IF selected_tree_status <> 'active' THEN
        RAISE EXCEPTION 'El árbol no está disponible';
    END IF;


    -- Bloquear la configuración mientras se valida.
    SELECT s.allow_money_gifts
    INTO money_allowed
    FROM public.tree_settings AS s
    WHERE s.tree_id = p_tree_id
    FOR SHARE;

    IF NOT FOUND OR NOT money_allowed THEN
        RAISE EXCEPTION
            'Este árbol no acepta regalos económicos';
    END IF;


    -- Bloquear el regalo.
    -- Esto serializa los intentos de pago del mismo regalo.
    SELECT g.*
    INTO selected_gift
    FROM public.gifts AS g
    WHERE g.id = p_gift_id
      AND g.tree_id = p_tree_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION
            'El regalo no existe para este árbol';
    END IF;

    IF selected_gift.gift_type <> 'money' THEN
        RAISE EXCEPTION
            'El regalo no es económico';
    END IF;

    IF selected_gift.status <> 'pending' THEN
        RAISE EXCEPTION
            'El regalo ya no está disponible para pago';
    END IF;


    -- Impedir nuevos intentos si ya existe
    -- un pago acreditado para el regalo.
    SELECT p.id
    INTO existing_paid_payment
    FROM public.payments AS p
    WHERE p.gift_id = p_gift_id
      AND p.tree_id = p_tree_id
      AND p.status = 'paid'
    LIMIT 1;

    IF FOUND THEN
        RAISE EXCEPTION
            'Este regalo ya tiene un pago acreditado';
    END IF;


    -- Cancelar los intentos anteriores.
    -- El nuevo importe sustituye al anterior.
    UPDATE public.payments
    SET status = 'cancelled'
    WHERE gift_id = p_gift_id
      AND tree_id = p_tree_id
      AND status = 'pending';


    -- Crear el nuevo intento.
    INSERT INTO public.payments (
        tree_id,
        gift_id,
        payment_method,
        amount,
        currency,
        status
    )
    VALUES (
        p_tree_id,
        p_gift_id,
        p_payment_method,
        p_amount_cents,
        'MXN',
        'pending'
    )
    RETURNING *
    INTO created_payment;

    RETURN created_payment;

END;
$$;


-- -----------------------------------------------------
-- 6. ACREDITACIÓN TRANSACCIONAL
-- -----------------------------------------------------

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
BEGIN

    -- Validar identificador externo.
    IF p_provider_payment_id IS NULL
       OR pg_catalog.btrim(p_provider_payment_id) = '' THEN

        RAISE EXCEPTION
            'El identificador de Mercado Pago no es válido';
    END IF;


    -- Bloquear el registro del pago.
    SELECT p.*
    INTO selected_payment
    FROM public.payments AS p
    WHERE p.id = p_payment_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION
            'El registro del pago no existe';
    END IF;


    -- Verificar método de pago.
    IF selected_payment.payment_method <> 'mercado_pago' THEN
        RAISE EXCEPTION
            'El pago no corresponde a Mercado Pago';
    END IF;


    -- Operación idempotente:
    -- una notificación repetida no acredita dos veces.
    IF selected_payment.status = 'paid' THEN

        IF selected_payment.provider_payment_id
           <> p_provider_payment_id THEN

            RAISE EXCEPTION
                'El pago ya fue asociado a otra transacción';
        END IF;

        RETURN selected_payment;
    END IF;


    -- Los intentos cancelados no pueden acreditarse.
    -- Si Mercado Pago confirma uno de estos pagos,
    -- el webhook deberá gestionar el caso por separado.
    IF selected_payment.status <> 'pending' THEN
        RAISE EXCEPTION
            'El intento de pago ya no está pendiente';
    END IF;


    -- Bloquear el regalo asociado.
    SELECT g.*
    INTO selected_gift
    FROM public.gifts AS g
    WHERE g.id = selected_payment.gift_id
      AND g.tree_id = selected_payment.tree_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION
            'El regalo asociado no existe';
    END IF;

    IF selected_gift.gift_type <> 'money' THEN
        RAISE EXCEPTION
            'El regalo no es económico';
    END IF;

    IF selected_gift.status <> 'pending' THEN
        RAISE EXCEPTION
            'El regalo ya no está pendiente';
    END IF;


    -- Acreditar el pago.
    -- El índice único existente también protege
    -- contra la reutilización del identificador externo.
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


    -- Liberar el regalo.
    UPDATE public.gifts
    SET status = 'received'
    WHERE id = selected_payment.gift_id
      AND tree_id = selected_payment.tree_id
      AND status = 'pending';

    IF NOT FOUND THEN
        RAISE EXCEPTION
            'No fue posible actualizar el regalo';
    END IF;


    -- Ambas actualizaciones pertenecen a la misma
    -- transacción PostgreSQL.
    -- Si cualquiera falla, ambas se revierten.

    RETURN selected_payment;

END;
$$;


-- -----------------------------------------------------
-- 7. PROTEGER LAS FUNCIONES
-- -----------------------------------------------------

REVOKE ALL ON FUNCTION
    public.create_payment_attempt(UUID, UUID, TEXT, BIGINT)
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION
    public.confirm_mercado_pago_payment(UUID, TEXT)
FROM PUBLIC, anon, authenticated;


GRANT EXECUTE ON FUNCTION
    public.create_payment_attempt(UUID, UUID, TEXT, BIGINT)
TO service_role;

GRANT EXECUTE ON FUNCTION
    public.confirm_mercado_pago_payment(UUID, TEXT)
TO service_role;


-- =====================================================
-- FIN 006
-- =====================================================
