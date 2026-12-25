-- ============================================================
-- Migrasi opsional untuk database Supabase yang sudah terisi data lama
-- Mengonversi konfluensi/setup lama ke 4 setup baru:
--   1. Break of Structure
--   2. Retest Break of Structure
--   3. Supply & Demand
--   4. Momentum Candle
-- ============================================================

UPDATE public.trades
SET setup_tags = ARRAY(
  SELECT DISTINCT
    CASE tag
      WHEN 'London Sweep' THEN 'Retest Break of Structure'
      WHEN 'H1 FVG' THEN 'Supply & Demand'
      WHEN 'Order Block M15' THEN 'Momentum Candle'
      WHEN 'Supply / Demand' THEN 'Supply & Demand'
      ELSE tag
    END
  FROM unnest(setup_tags) AS tag
)
WHERE setup_tags && ARRAY['London Sweep', 'H1 FVG', 'Order Block M15', 'Supply / Demand'];

UPDATE public.prop_accounts
SET notes = 'Fokus pada setup Break of Structure, Retest Break of Structure, Supply & Demand, dan Momentum Candle dengan risiko maksimal 0.5% per posisi.'
WHERE slug = 'ftmo';
