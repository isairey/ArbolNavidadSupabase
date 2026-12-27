
-- =====================================================
-- MI ÁRBOL DE NAVIDAD
-- 004 - Supabase Storage
-- =====================================================

-- -----------------------------------------------------
-- RECURSOS PÚBLICOS
-- -----------------------------------------------------

INSERT INTO storage.buckets (
    id,
    name,
    public,
    file_size_limit,
    allowed_mime_types
)
VALUES (
    'tree-assets',
    'tree-assets',
    TRUE,
    5242880,
    ARRAY[
        'image/jpeg',
        'image/png',
        'image/webp',
        'image/gif'
    ]
)
ON CONFLICT (id) DO NOTHING;


-- -----------------------------------------------------
-- COMPROBANTES PRIVADOS
-- -----------------------------------------------------

INSERT INTO storage.buckets (
    id,
    name,
    public,
    file_size_limit,
    allowed_mime_types
)
VALUES (
    'payment-proofs',
    'payment-proofs',
    FALSE,
    10485760,
    ARRAY[
        'image/jpeg',
        'image/png',
        'image/webp',
        'application/pdf'
    ]
)
ON CONFLICT (id) DO NOTHING;


-- =====================================================
-- FIN 004
-- =====================================================
