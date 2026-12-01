-- BeautyFlow 016: explicit plan currency for Cuba-first billing.
ALTER TABLE planes ADD COLUMN IF NOT EXISTS moneda TEXT NOT NULL DEFAULT 'CUP';
ALTER TABLE planes DROP CONSTRAINT IF EXISTS planes_moneda_check;
ALTER TABLE planes ADD CONSTRAINT planes_moneda_check CHECK (moneda='CUP');
UPDATE planes SET moneda='CUP';
