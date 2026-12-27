
-- =====================================================
-- MI ÁRBOL DE NAVIDAD
-- 001 - Árboles y configuración
-- =====================================================

CREATE TABLE public.trees (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    slug VARCHAR(80) NOT NULL UNIQUE,

    owner_name VARCHAR(100) NOT NULL,

    -- Hash SHA-256 del token privado.
    -- Nunca almacenar el token original.
    owner_token_hash TEXT NOT NULL,

    status VARCHAR(20) NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'disabled', 'deleted')),

    release_at TIMESTAMPTZ NOT NULL,

    gifts_opened_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT trees_slug_format
        CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),

    CONSTRAINT trees_owner_name_not_empty
        CHECK (length(trim(owner_name)) > 0),

    CONSTRAINT trees_owner_token_not_empty
        CHECK (length(trim(owner_token_hash)) > 0)
);

CREATE INDEX idx_trees_status
    ON public.trees(status);

CREATE INDEX idx_trees_release_at
    ON public.trees(release_at);


-- -----------------------------------------------------
-- CONFIGURACIÓN DE CADA ÁRBOL
-- -----------------------------------------------------

CREATE TABLE public.tree_settings (
    tree_id UUID PRIMARY KEY
        REFERENCES public.trees(id) ON DELETE CASCADE,

    theme VARCHAR(50) NOT NULL DEFAULT 'classic',

    allow_anonymous BOOLEAN NOT NULL DEFAULT TRUE,

    allow_named_gifts BOOLEAN NOT NULL DEFAULT TRUE,

    allow_virtual_gifts BOOLEAN NOT NULL DEFAULT TRUE,

    allow_money_gifts BOOLEAN NOT NULL DEFAULT TRUE,

    customizations JSONB NOT NULL DEFAULT '{}'::JSONB,

    payment_instructions JSONB NOT NULL DEFAULT '{}'::JSONB,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT tree_settings_customizations_object
        CHECK (jsonb_typeof(customizations) = 'object'),

    CONSTRAINT tree_settings_payment_object
        CHECK (jsonb_typeof(payment_instructions) = 'object')
);


-- -----------------------------------------------------
-- ACTUALIZACIÓN AUTOMÁTICA DE FECHAS
-- -----------------------------------------------------

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
    NEW.updated_at = pg_catalog.now();
    RETURN NEW;
END;
$$;

CREATE TRIGGER set_trees_updated_at
BEFORE UPDATE ON public.trees
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER set_tree_settings_updated_at
BEFORE UPDATE ON public.tree_settings
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();


-- -----------------------------------------------------
-- CREACIÓN AUTOMÁTICA DE CONFIGURACIÓN
-- -----------------------------------------------------

CREATE OR REPLACE FUNCTION public.create_default_tree_settings()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    INSERT INTO public.tree_settings (tree_id)
    VALUES (NEW.id);

    RETURN NEW;
END;
$$;

CREATE TRIGGER create_tree_settings_after_insert
AFTER INSERT ON public.trees
FOR EACH ROW
EXECUTE FUNCTION public.create_default_tree_settings();


-- =====================================================
-- FIN 001
-- =====================================================
