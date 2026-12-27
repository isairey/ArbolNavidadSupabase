
-- =====================================================
-- MI ÁRBOL DE NAVIDAD
-- 003 - Pagos y transferencias
-- =====================================================

CREATE TABLE public.payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    tree_id UUID NOT NULL,

    gift_id UUID NOT NULL,

    payment_method VARCHAR(30) NOT NULL
        CHECK (
            payment_method IN (
                'mercado_pago',
                'bank_transfer'
            )
        ),

    -- Importe expresado en centavos de MXN.
    -- Ejemplo: $50.00 = 5000.
    amount BIGINT NOT NULL
        CHECK (amount > 0),

    currency VARCHAR(3) NOT NULL DEFAULT 'MXN'
        CHECK (currency = 'MXN'),

    status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (
            status IN (
                'pending',
                'paid',
                'rejected',
                'expired',
                'refunded'
            )
        ),

    provider_payment_id TEXT,

    transfer_reference TEXT,

    proof_storage_path TEXT,

    verified_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT payments_gift_tree_fk
        FOREIGN KEY (gift_id, tree_id)
        REFERENCES public.gifts(id, tree_id)
        ON DELETE CASCADE
);

CREATE INDEX idx_payments_tree
    ON public.payments(tree_id);

CREATE INDEX idx_payments_gift
    ON public.payments(gift_id);

CREATE INDEX idx_payments_status
    ON public.payments(status);

CREATE INDEX idx_payments_created
    ON public.payments(created_at DESC);


-- Un identificador de Mercado Pago no puede repetirse.
CREATE UNIQUE INDEX idx_payments_provider_unique
    ON public.payments(payment_method, provider_payment_id)
    WHERE provider_payment_id IS NOT NULL;


-- -----------------------------------------------------
-- VALIDACIÓN DEL TIPO DE REGALO
-- -----------------------------------------------------

CREATE OR REPLACE FUNCTION public.validate_money_payment()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    selected_gift_type TEXT;
BEGIN
    SELECT gift_type
    INTO selected_gift_type
    FROM public.gifts
    WHERE id = NEW.gift_id
      AND tree_id = NEW.tree_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'El regalo indicado no existe para este árbol';
    END IF;

    IF selected_gift_type <> 'money' THEN
        RAISE EXCEPTION 'Los pagos solamente pueden asociarse a regalos económicos';
    END IF;

    RETURN NEW;
END;
$$;

CREATE TRIGGER validate_payment_gift
BEFORE INSERT OR UPDATE OF gift_id, tree_id
ON public.payments
FOR EACH ROW
EXECUTE FUNCTION public.validate_money_payment();


-- -----------------------------------------------------
-- ACTUALIZACIÓN DE FECHAS
-- -----------------------------------------------------

CREATE TRIGGER set_payments_updated_at
BEFORE UPDATE ON public.payments
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();


-- =====================================================
-- FIN 003
-- =====================================================
