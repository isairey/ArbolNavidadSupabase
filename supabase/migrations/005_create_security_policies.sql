
-- =====================================================
-- MI ÁRBOL DE NAVIDAD
-- 005 - Seguridad y RLS
-- =====================================================

-- -----------------------------------------------------
-- VALIDACIÓN DE CONFIGURACIÓN DE REGALOS
-- -----------------------------------------------------

CREATE OR REPLACE FUNCTION public.validate_gift_settings()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    selected_tree_status TEXT;
    anonymous_allowed BOOLEAN;
    named_allowed BOOLEAN;
    virtual_allowed BOOLEAN;
    money_allowed BOOLEAN;
BEGIN
    SELECT
        t.status,
        s.allow_anonymous,
        s.allow_named_gifts,
        s.allow_virtual_gifts,
        s.allow_money_gifts
    INTO
        selected_tree_status,
        anonymous_allowed,
        named_allowed,
        virtual_allowed,
        money_allowed
    FROM public.trees AS t
    INNER JOIN public.tree_settings AS s
        ON s.tree_id = t.id
    WHERE t.id = NEW.tree_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'El árbol o su configuración no existen';
    END IF;

    IF selected_tree_status <> 'active' THEN
        RAISE EXCEPTION 'Este árbol no está disponible para recibir regalos';
    END IF;

    IF NEW.is_anonymous AND NOT anonymous_allowed THEN
        RAISE EXCEPTION 'Este árbol no permite regalos anónimos';
    END IF;

    IF NOT NEW.is_anonymous AND NOT named_allowed THEN
        RAISE EXCEPTION 'Este árbol no permite regalos identificados';
    END IF;

    IF NEW.gift_type = 'virtual' AND NOT virtual_allowed THEN
        RAISE EXCEPTION 'Este árbol no permite regalos virtuales';
    END IF;

    IF NEW.gift_type = 'money' AND NOT money_allowed THEN
        RAISE EXCEPTION 'Este árbol no permite regalos económicos';
    END IF;

    RETURN NEW;
END;
$$;

CREATE TRIGGER validate_gift_settings_before_write
BEFORE INSERT OR UPDATE OF
    tree_id,
    gift_type,
    is_anonymous
ON public.gifts
FOR EACH ROW
EXECUTE FUNCTION public.validate_gift_settings();


-- -----------------------------------------------------
-- HABILITAR ROW LEVEL SECURITY
-- -----------------------------------------------------

ALTER TABLE public.trees ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.tree_settings ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.gift_designs ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.gifts ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;


-- -----------------------------------------------------
-- REVOCAR ACCESO DIRECTO
-- -----------------------------------------------------

REVOKE ALL ON TABLE
    public.trees,
    public.tree_settings,
    public.gift_designs,
    public.gifts,
    public.payments
FROM PUBLIC, anon, authenticated;


-- -----------------------------------------------------
-- PERMITIR OPERACIONES AL BACKEND SEGURO
-- -----------------------------------------------------

GRANT USAGE ON SCHEMA public TO service_role;

GRANT ALL PRIVILEGES ON TABLE
    public.trees,
    public.tree_settings,
    public.gift_designs,
    public.gifts,
    public.payments
TO service_role;


-- -----------------------------------------------------
-- PROTEGER FUNCIONES INTERNAS
-- -----------------------------------------------------

REVOKE ALL ON FUNCTION public.set_updated_at()
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION public.create_default_tree_settings()
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION public.validate_money_payment()
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION public.validate_gift_settings()
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.set_updated_at()
TO service_role;

GRANT EXECUTE ON FUNCTION public.create_default_tree_settings()
TO service_role;

GRANT EXECUTE ON FUNCTION public.validate_money_payment()
TO service_role;

GRANT EXECUTE ON FUNCTION public.validate_gift_settings()
TO service_role;


-- -----------------------------------------------------
-- PROTECCIÓN ADICIONAL DE COMPROBANTES
-- -----------------------------------------------------

-- Bloquea el acceso directo de usuarios públicos
-- y autenticados al bucket de comprobantes.
-- Las Edge Functions utilizarán service_role.

CREATE POLICY block_direct_payment_proof_access
ON storage.objects
AS RESTRICTIVE
FOR ALL
TO anon, authenticated
USING (bucket_id <> 'payment-proofs')
WITH CHECK (bucket_id <> 'payment-proofs');


-- =====================================================
-- FIN 005
-- =====================================================
