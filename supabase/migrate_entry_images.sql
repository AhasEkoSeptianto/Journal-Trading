-- ============================================================
-- Migrasi untuk menambahkan kolom screenshot alasan entry (Cloudinary)
-- Jalankan sekali di SQL Editor Supabase
-- ============================================================

ALTER TABLE public.trades
  ADD COLUMN IF NOT EXISTS entry_images text[] NOT NULL DEFAULT '{}';
