
-- =====================================================
-- MI ÁRBOL DE NAVIDAD
-- 002 - Diseños y regalos
-- =====================================================

-- -----------------------------------------------------
-- CATÁLOGO DE DISEÑOS
-- -----------------------------------------------------

CREATE TABLE public.gift_designs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    name VARCHAR(100) NOT NULL,

    description TEXT,

    image_url TEXT,

    color VARCHAR(30),

    ribbon VARCHAR(30),

    shape VARCHAR(30),

    texture VARCHAR(30),

    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    sort_order INTEGER NOT NULL DEFAULT 0,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT gift_designs_name_not_empty
        CHECK (length(trim(name)) > 0)
);

CREATE INDEX idx_gift_designs_active
    ON public.gift_designs(is_active, sort_order);


-- -----------------------------------------------------
-- REGALOS
-- -----------------------------------------------------

CREATE TABLE public.gifts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    tree_id UUID NOT NULL
        REFERENCES public.trees(id) ON DELETE CASCADE,

    gift_design_id UUID
        REFERENCES public.gift_designs(id) ON DELETE SET NULL,

    gift_type VARCHAR(20) NOT NULL DEFAULT 'virtual'
        CHECK (gift_type IN ('virtual', 'money')),

    sender_name VARCHAR(100),

    is_anonymous BOOLEAN NOT NULL DEFAULT FALSE,

    message TEXT NOT NULL,

    status VARCHAR(20) NOT NULL DEFAULT 'received'
        CHECK (
            status IN (
                'pending',
                'received',
                'hidden',
                'removed'
            )
        ),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT gifts_sender_identity
        CHECK (
            (
                is_anonymous = TRUE
                AND sender_name IS NULL
            )
            OR
            (
                is_anonymous = FALSE
                AND sender_name IS NOT NULL
                AND length(trim(sender_name)) > 0
            )
        ),

    CONSTRAINT gifts_message_not_empty
        CHECK (length(trim(message)) > 0),

    CONSTRAINT gifts_message_length
        CHECK (length(message) <= 1000),

    -- Necesario para relacionar pagos con el mismo árbol.
    CONSTRAINT gifts_id_tree_unique
        UNIQUE (id, tree_id)
);

CREATE INDEX idx_gifts_tree
    ON public.gifts(tree_id);

CREATE INDEX idx_gifts_tree_created
    ON public.gifts(tree_id, created_at DESC);

CREATE INDEX idx_gifts_tree_status
    ON public.gifts(tree_id, status);

CREATE INDEX idx_gifts_type
    ON public.gifts(tree_id, gift_type);


-- =====================================================
-- FIN 002
-- =====================================================
