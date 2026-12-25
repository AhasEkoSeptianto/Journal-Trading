-- ============================================================
-- JurnalProp — Supabase Seed Data (Desember 2026)
-- Generated automatically by backend/scripts/generateSeedSql.js
-- ============================================================

-- 1. Seed Prop Firm Accounts
INSERT INTO public.prop_accounts (
  id, slug, name, firm, account_number, server, leverage, phase, stage_label, status,
  initial_balance, profit_target_pct, daily_dd_limit_pct, max_loss_limit_pct, profit_split_pct,
  min_trading_days, historical_max_loss, started_at, reset_time_label, notes
) VALUES (
  '11111111-1111-4111-8111-111111111101', 'ftmo', 'FTMO 100K — Phase 1', 'FTMO', '#FTMO-884192',
  'FTMO-Demo2', '1:100', 'challenge', 'Phase 1', 'active',
  100000, 10, 5, 10, 80,
  4, 1120, '2026-12-02', '05:00 WIB (00:00 waktu server)', 'Fokus pada setup Break of Structure, Retest Break of Structure, Supply & Demand, dan Momentum Candle dengan risiko maksimal 0.5% per posisi.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.prop_accounts (
  id, slug, name, firm, account_number, server, leverage, phase, stage_label, status,
  initial_balance, profit_target_pct, daily_dd_limit_pct, max_loss_limit_pct, profit_split_pct,
  min_trading_days, historical_max_loss, started_at, reset_time_label, notes
) VALUES (
  '11111111-1111-4111-8111-111111111102', 'fundednext', 'FundedNext 50K — Express', 'FundedNext', '#FN-509231',
  'FundedNext-Live', '1:100', 'funded', 'Funded', 'active',
  50000, 0, 5, 10, 80,
  5, 480, '2026-11-18', '05:00 WIB (00:00 waktu server)', 'Akun funded aktif. Pertahankan konsistensi untuk payout bi-weekly 80% profit split.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.prop_accounts (
  id, slug, name, firm, account_number, server, leverage, phase, stage_label, status,
  initial_balance, profit_target_pct, daily_dd_limit_pct, max_loss_limit_pct, profit_split_pct,
  min_trading_days, historical_max_loss, started_at, reset_time_label, notes
) VALUES (
  '11111111-1111-4111-8111-111111111103', 'the5ers', 'The5ers 25K — High Stakes', 'The5ers', '#5ERS-25410',
  'FivePercent-MT5', '1:100', 'challenge', 'Step 1', 'active',
  25000, 8, 5, 10, 80,
  3, 525, '2026-12-10', '05:00 WIB (00:00 waktu server)', 'Target profit 8% ($2,000). Hindari entry impulsif sebelum konfirmasi candle sesi NY.'
) ON CONFLICT (id) DO NOTHING;

-- 2. Seed 38 Trades (Desember 2026)
INSERT INTO public.trades (
  id, trade_code, account_id, pair, direction, session, entry_time, exit_time,
  entry_price, stop_loss, take_profit, exit_price, lot_size, risk_amount, commission_swap,
  pips, mae_pips, mfe_pips, rr_ratio, outcome, net_pnl, setup_tags, emotion,
  rule_risk_under_1pct, rule_no_news, rule_daily_dd_safe, rule_followed_plan, rule_no_revenge,
  discipline_grade, notes, review_notes
) VALUES (
  '22222222-2222-4222-8222-222222220038', '#TR-2026-038', '11111111-1111-4111-8111-111111111101', 'XAUUSD', 'BUY',
  'London Open', '2026-12-24T14:30:00+07:00', '2026-12-24T18:15:00+07:00',
  2642.5, 2634, 2666.3, 2666.3,
  0.5, 425, -3.5,
  238, -14, 242, 2.8, 'win', 1140,
  ARRAY['Retest Break of Structure', 'Supply & Demand']::text[], 'Tenang & Disiplin',
  true, true, true, true, true,
  'A+', 'London Sweep H1 FVG, eksekusi disiplin', 'Eksekusi sangat sabar menunggu sweep likuiditas sesi London di area H1 FVG. Tidak menggeser SL dan membiarkan harga menyentuh TP penuh di 2,666.30.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.trades (
  id, trade_code, account_id, pair, direction, session, entry_time, exit_time,
  entry_price, stop_loss, take_profit, exit_price, lot_size, risk_amount, commission_swap,
  pips, mae_pips, mfe_pips, rr_ratio, outcome, net_pnl, setup_tags, emotion,
  rule_risk_under_1pct, rule_no_news, rule_daily_dd_safe, rule_followed_plan, rule_no_revenge,
  discipline_grade, notes, review_notes
) VALUES (
  '22222222-2222-4222-8222-222222220037', '#TR-2026-037', '11111111-1111-4111-8111-111111111102', 'EURUSD', 'SELL',
  'Asia', '2026-12-24T09:15:00+07:00', '2026-12-24T11:40:00+07:00',
  1.0524, 1.0539, 1.04925, 1.04925,
  2, 300, -6,
  31.5, -4.2, 34, 2.1, 'win', 630,
  ARRAY['Break of Structure', 'Supply & Demand']::text[], 'Tenang & Disiplin',
  true, true, true, true, true,
  'A', 'Break of Structure sesi Asia, TP di likuiditas', 'Struktur M15 jelas patah ke bawah, keluar tepat sebelum area demand H4.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.trades (
  id, trade_code, account_id, pair, direction, session, entry_time, exit_time,
  entry_price, stop_loss, take_profit, exit_price, lot_size, risk_amount, commission_swap,
  pips, mae_pips, mfe_pips, rr_ratio, outcome, net_pnl, setup_tags, emotion,
  rule_risk_under_1pct, rule_no_news, rule_daily_dd_safe, rule_followed_plan, rule_no_revenge,
  discipline_grade, notes, review_notes
) VALUES (
  '22222222-2222-4222-8222-222222220036', '#TR-2026-036', '11111111-1111-4111-8111-111111111103', 'NAS100', 'BUY',
  'New York Open', '2026-12-23T20:45:00+07:00', '2026-12-23T21:18:00+07:00',
  21410, 21348, 21534, 21348,
  0.5, 310, -2,
  -62, -62, 18, -1, 'loss', -310,
  ARRAY['Momentum Candle']::text[], 'FOMO',
  false, true, true, false, true,
  'C', 'Entry terlalu cepat sebelum konfirmasi candle NY', 'Harus menunggu penutupan candle M15 penuh saat pembukaan New York.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.trades (
  id, trade_code, account_id, pair, direction, session, entry_time, exit_time,
  entry_price, stop_loss, take_profit, exit_price, lot_size, risk_amount, commission_swap,
  pips, mae_pips, mfe_pips, rr_ratio, outcome, net_pnl, setup_tags, emotion,
  rule_risk_under_1pct, rule_no_news, rule_daily_dd_safe, rule_followed_plan, rule_no_revenge,
  discipline_grade, notes, review_notes
) VALUES (
  '22222222-2222-4222-8222-222222220035', '#TR-2026-035', '11111111-1111-4111-8111-111111111101', 'GBPUSD', 'SELL',
  'London Open', '2026-12-23T15:10:00+07:00', '2026-12-23T16:45:00+07:00',
  1.2586, 1.2607, 1.2544, 1.2607,
  2, 420, -5,
  -21, -21, 9, -1, 'loss', -420,
  ARRAY['Supply & Demand']::text[], 'Percaya Diri',
  true, true, true, true, true,
  'A', 'Rejeksi supply harian sesuai rencana', 'Loss sehat sesuai rencana trading. Harga tetap menembus zona supply.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.trades (
  id, trade_code, account_id, pair, direction, session, entry_time, exit_time,
  entry_price, stop_loss, take_profit, exit_price, lot_size, risk_amount, commission_swap,
  pips, mae_pips, mfe_pips, rr_ratio, outcome, net_pnl, setup_tags, emotion,
  rule_risk_under_1pct, rule_no_news, rule_daily_dd_safe, rule_followed_plan, rule_no_revenge,
  discipline_grade, notes, review_notes
) VALUES (
  '22222222-2222-4222-8222-222222220034', '#TR-2026-034', '11111111-1111-4111-8111-111111111102', 'XAUUSD', 'BUY',
  'London-NY Overlap', '2026-12-22T19:30:00+07:00', '2026-12-22T22:15:00+07:00',
  2618, 2611.9, 2637.6, 2637.6,
  0.5, 305, -3.5,
  196, -8, 210, 3.2, 'win', 980,
  ARRAY['Momentum Candle', 'Supply & Demand']::text[], 'Tenang & Disiplin',
  true, true, true, true, true,
  'A+', 'Pullback sesi NY ke order block M15', 'Reaksi sangat kuat dari OB M15 bertepatan dengan overlap London-NY.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.trades (
  id, trade_code, account_id, pair, direction, session, entry_time, exit_time,
  entry_price, stop_loss, take_profit, exit_price, lot_size, risk_amount, commission_swap,
  pips, mae_pips, mfe_pips, rr_ratio, outcome, net_pnl, setup_tags, emotion,
  rule_risk_under_1pct, rule_no_news, rule_daily_dd_safe, rule_followed_plan, rule_no_revenge,
  discipline_grade, notes, review_notes
) VALUES (
  '22222222-2222-4222-8222-222222220033', '#TR-2026-033', '11111111-1111-4111-8111-111111111101', 'EURUSD', 'BUY',
  'London Open', '2026-12-22T14:40:00+07:00', '2026-12-22T17:10:00+07:00',
  1.0442, 1.0427, 1.0475, 1.0475,
  1.5, 225, -4.5,
  33, -3, 36, 2.2, 'win', 500,
  ARRAY['Retest Break of Structure', 'Break of Structure']::text[], 'Percaya Diri',
  true, true, true, true, true,
  'A', 'Sweep low Asia lalu MSS naik', 'Sangat rapi, risiko kecil dan target tercapai sebelum sesi NY.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.trades (
  id, trade_code, account_id, pair, direction, session, entry_time, exit_time,
  entry_price, stop_loss, take_profit, exit_price, lot_size, risk_amount, commission_swap,
  pips, mae_pips, mfe_pips, rr_ratio, outcome, net_pnl, setup_tags, emotion,
  rule_risk_under_1pct, rule_no_news, rule_daily_dd_safe, rule_followed_plan, rule_no_revenge,
  discipline_grade, notes, review_notes
) VALUES (
  '22222222-2222-4222-8222-222222220032', '#TR-2026-032', '11111111-1111-4111-8111-111111111101', 'NAS100', 'BUY',
  'New York Open', '2026-12-21T20:05:00+07:00', '2026-12-21T22:20:00+07:00',
  21240, 21200, 21336, 21336,
  1, 400, -4,
  96, -11, 108, 2.4, 'win', 960,
  ARRAY['Momentum Candle']::text[], 'Tenang & Disiplin',
  true, true, true, true, true,
  'A+', 'NY Open Order Block M15', 'Tunggu likuiditas pembukaan disapu lalu masuk searah tren H4.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.trades (
  id, trade_code, account_id, pair, direction, session, entry_time, exit_time,
  entry_price, stop_loss, take_profit, exit_price, lot_size, risk_amount, commission_swap,
  pips, mae_pips, mfe_pips, rr_ratio, outcome, net_pnl, setup_tags, emotion,
  rule_risk_under_1pct, rule_no_news, rule_daily_dd_safe, rule_followed_plan, rule_no_revenge,
  discipline_grade, notes, review_notes
) VALUES (
  '22222222-2222-4222-8222-222222220031', '#TR-2026-031', '11111111-1111-4111-8111-111111111103', 'GBPUSD', 'BUY',
  'London Open', '2026-12-21T15:00:00+07:00', '2026-12-21T17:30:00+07:00',
  1.2535, 1.252, 1.2568, 1.2568,
  1, 150, -3,
  33, -5, 37, 2.2, 'win', 530,
  ARRAY['Retest Break of Structure', 'Supply & Demand']::text[], 'Tenang & Disiplin',
  true, true, true, true, true,
  'A', 'Konfirmasi H1 FVG sesi London', 'Sesuai trading plan.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.trades (
  id, trade_code, account_id, pair, direction, session, entry_time, exit_time,
  entry_price, stop_loss, take_profit, exit_price, lot_size, risk_amount, commission_swap,
  pips, mae_pips, mfe_pips, rr_ratio, outcome, net_pnl, setup_tags, emotion,
  rule_risk_under_1pct, rule_no_news, rule_daily_dd_safe, rule_followed_plan, rule_no_revenge,
  discipline_grade, notes, review_notes
) VALUES (
  '22222222-2222-4222-8222-222222220030', '#TR-2026-030', '11111111-1111-4111-8111-111111111102', 'XAUUSD', 'SELL',
  'London-NY Overlap', '2026-12-18T19:15:00+07:00', '2026-12-18T21:00:00+07:00',
  2630.5, 2638, 2612.5, 2612.5,
  0.4, 300, -2.8,
  180, -9.5, 192, 2.4, 'win', 400,
  ARRAY['Supply & Demand', 'Break of Structure']::text[], 'Tenang & Disiplin',
  true, true, true, true, true,
  'A+', 'Rejeksi supply H4 setelah sweep high mingguan', 'Sabar menunggu konfirmasi BOS di M5.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.trades (
  id, trade_code, account_id, pair, direction, session, entry_time, exit_time,
  entry_price, stop_loss, take_profit, exit_price, lot_size, risk_amount, commission_swap,
  pips, mae_pips, mfe_pips, rr_ratio, outcome, net_pnl, setup_tags, emotion,
  rule_risk_under_1pct, rule_no_news, rule_daily_dd_safe, rule_followed_plan, rule_no_revenge,
  discipline_grade, notes, review_notes
) VALUES (
  '22222222-2222-4222-8222-222222220029', '#TR-2026-029', '11111111-1111-4111-8111-111111111101', 'USDJPY', 'BUY',
  'Asia', '2026-12-18T08:30:00+07:00', '2026-12-18T12:15:00+07:00',
  153.4, 153.15, 153.95, 153.95,
  1, 165, -3,
  55, -6, 61, 2.2, 'win', 360,
  ARRAY['Momentum Candle']::text[], 'Percaya Diri',
  true, true, true, true, true,
  'A', 'Continuation tren naik sesi Asia', 'Eksekusi bersih tanpa intervensi manual.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.trades (
  id, trade_code, account_id, pair, direction, session, entry_time, exit_time,
  entry_price, stop_loss, take_profit, exit_price, lot_size, risk_amount, commission_swap,
  pips, mae_pips, mfe_pips, rr_ratio, outcome, net_pnl, setup_tags, emotion,
  rule_risk_under_1pct, rule_no_news, rule_daily_dd_safe, rule_followed_plan, rule_no_revenge,
  discipline_grade, notes, review_notes
) VALUES (
  '22222222-2222-4222-8222-222222220028', '#TR-2026-028', '11111111-1111-4111-8111-111111111103', 'EURUSD', 'SELL',
  'London Open', '2026-12-18T14:55:00+07:00', '2026-12-18T16:10:00+07:00',
  1.0412, 1.0428, 1.0378, 1.0428,
  1.5, 240, -4,
  -16, -16, 7, -1, 'loss', -240,
  ARRAY['Break of Structure']::text[], 'Ragu-ragu',
  true, true, true, false, true,
  'B', 'Counter trend melawan momentum DXY', 'Cek korelasi DXY sebelum mengambil entry SELL pada EURUSD.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.trades (
  id, trade_code, account_id, pair, direction, session, entry_time, exit_time,
  entry_price, stop_loss, take_profit, exit_price, lot_size, risk_amount, commission_swap,
  pips, mae_pips, mfe_pips, rr_ratio, outcome, net_pnl, setup_tags, emotion,
  rule_risk_under_1pct, rule_no_news, rule_daily_dd_safe, rule_followed_plan, rule_no_revenge,
  discipline_grade, notes, review_notes
) VALUES (
  '22222222-2222-4222-8222-222222220027', '#TR-2026-027', '11111111-1111-4111-8111-111111111101', 'XAUUSD', 'BUY',
  'New York Open', '2026-12-17T20:15:00+07:00', '2026-12-17T20:55:00+07:00',
  2648, 2639, 2666, 2639,
  0.45, 405, -3,
  -90, -90, 15, -1, 'loss', -415,
  ARRAY['Supply & Demand']::text[], 'Ragu-ragu',
  true, false, true, false, true,
  'C', 'Masuk terlalu dekat dengan rilis berita AS', 'Disiplin aturan news window wajib dipatuhi 15 menit sebelum rilis.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.trades (
  id, trade_code, account_id, pair, direction, session, entry_time, exit_time,
  entry_price, stop_loss, take_profit, exit_price, lot_size, risk_amount, commission_swap,
  pips, mae_pips, mfe_pips, rr_ratio, outcome, net_pnl, setup_tags, emotion,
  rule_risk_under_1pct, rule_no_news, rule_daily_dd_safe, rule_followed_plan, rule_no_revenge,
  discipline_grade, notes, review_notes
) VALUES (
  '22222222-2222-4222-8222-222222220026', '#TR-2026-026', '11111111-1111-4111-8111-111111111103', 'XAUUSD', 'BUY',
  'London Open', '2026-12-16T14:20:00+07:00', '2026-12-16T17:45:00+07:00',
  2628, 2621, 2647.5, 2647.5,
  0.45, 210, -2,
  195, -6, 202, 2.79, 'win', 885.5,
  ARRAY['Retest Break of Structure', 'Supply & Demand']::text[], 'Tenang & Disiplin',
  true, true, true, true, true,
  'A+', 'Sweep low London sempurna ke FVG H1', 'Setup A+ terbaik minggu ke-3 pada akun The5ers.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.trades (
  id, trade_code, account_id, pair, direction, session, entry_time, exit_time,
  entry_price, stop_loss, take_profit, exit_price, lot_size, risk_amount, commission_swap,
  pips, mae_pips, mfe_pips, rr_ratio, outcome, net_pnl, setup_tags, emotion,
  rule_risk_under_1pct, rule_no_news, rule_daily_dd_safe, rule_followed_plan, rule_no_revenge,
  discipline_grade, notes, review_notes
) VALUES (
  '22222222-2222-4222-8222-222222220025', '#TR-2026-025', '11111111-1111-4111-8111-111111111102', 'GBPUSD', 'SELL',
  'London-NY Overlap', '2026-12-16T19:00:00+07:00', '2026-12-16T21:10:00+07:00',
  1.2695, 1.2715, 1.2655, 1.2655,
  1, 200, -4.5,
  40, -5.5, 44, 2, 'win', 320,
  ARRAY['Supply & Demand']::text[], 'Tenang & Disiplin',
  true, true, true, true, true,
  'A', 'Rejeksi zona supply mingguan', 'Take profit pas di likuiditas internal.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.trades (
  id, trade_code, account_id, pair, direction, session, entry_time, exit_time,
  entry_price, stop_loss, take_profit, exit_price, lot_size, risk_amount, commission_swap,
  pips, mae_pips, mfe_pips, rr_ratio, outcome, net_pnl, setup_tags, emotion,
  rule_risk_under_1pct, rule_no_news, rule_daily_dd_safe, rule_followed_plan, rule_no_revenge,
  discipline_grade, notes, review_notes
) VALUES (
  '22222222-2222-4222-8222-222222220024', '#TR-2026-024', '11111111-1111-4111-8111-111111111101', 'XAUUSD', 'BUY',
  'London Open', '2026-12-15T14:15:00+07:00', '2026-12-15T16:50:00+07:00',
  2634, 2627, 2650.5, 2650.5,
  0.5, 350, -3.5,
  165, -12, 174, 2.36, 'win', 525,
  ARRAY['Retest Break of Structure', 'Momentum Candle']::text[], 'Tenang & Disiplin',
  true, true, true, true, true,
  'A+', 'Sweep Asia low lalu mitigasi OB M15', 'Entry presisi tanpa drawdown berlebih.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.trades (
  id, trade_code, account_id, pair, direction, session, entry_time, exit_time,
  entry_price, stop_loss, take_profit, exit_price, lot_size, risk_amount, commission_swap,
  pips, mae_pips, mfe_pips, rr_ratio, outcome, net_pnl, setup_tags, emotion,
  rule_risk_under_1pct, rule_no_news, rule_daily_dd_safe, rule_followed_plan, rule_no_revenge,
  discipline_grade, notes, review_notes
) VALUES (
  '22222222-2222-4222-8222-222222220023', '#TR-2026-023', '11111111-1111-4111-8111-111111111102', 'EURUSD', 'BUY',
  'London Open', '2026-12-15T15:30:00+07:00', '2026-12-15T17:15:00+07:00',
  1.049, 1.0478, 1.0518, 1.0518,
  1.2, 144, -3,
  28, -3.5, 31, 2.33, 'win', 335,
  ARRAY['Break of Structure']::text[], 'Percaya Diri',
  true, true, true, true, true,
  'A', 'Continuation struktur bullish M15', 'Manajemen posisi baik.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.trades (
  id, trade_code, account_id, pair, direction, session, entry_time, exit_time,
  entry_price, stop_loss, take_profit, exit_price, lot_size, risk_amount, commission_swap,
  pips, mae_pips, mfe_pips, rr_ratio, outcome, net_pnl, setup_tags, emotion,
  rule_risk_under_1pct, rule_no_news, rule_daily_dd_safe, rule_followed_plan, rule_no_revenge,
  discipline_grade, notes, review_notes
) VALUES (
  '22222222-2222-4222-8222-222222220022', '#TR-2026-022', '11111111-1111-4111-8111-111111111103', 'USDJPY', 'SELL',
  'New York Open', '2026-12-15T20:20:00+07:00', '2026-12-15T21:10:00+07:00',
  153.85, 154.08, 153.35, 154.08,
  1.2, 270, -3,
  -23, -23, 6, -1, 'loss', -270,
  ARRAY['Supply & Demand']::text[], 'Ragu-ragu',
  true, true, true, true, true,
  'B', 'Breakout kuat mengalahkan area supply', 'Risiko terjaga dengan baik.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.trades (
  id, trade_code, account_id, pair, direction, session, entry_time, exit_time,
  entry_price, stop_loss, take_profit, exit_price, lot_size, risk_amount, commission_swap,
  pips, mae_pips, mfe_pips, rr_ratio, outcome, net_pnl, setup_tags, emotion,
  rule_risk_under_1pct, rule_no_news, rule_daily_dd_safe, rule_followed_plan, rule_no_revenge,
  discipline_grade, notes, review_notes
) VALUES (
  '22222222-2222-4222-8222-222222220021', '#TR-2026-021', '11111111-1111-4111-8111-111111111101', 'EURUSD', 'SELL',
  'London Open', '2026-12-14T14:50:00+07:00', '2026-12-14T18:00:00+07:00',
  1.053, 1.0548, 1.049, 1.049,
  1.7, 306, -4,
  40, -6, 43, 2.24, 'win', 485,
  ARRAY['Retest Break of Structure', 'Supply & Demand']::text[], 'Tenang & Disiplin',
  true, true, true, true, true,
  'A+', 'Sweep high London ke zona supply H4', 'Eksekusi sesuai playbook.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.trades (
  id, trade_code, account_id, pair, direction, session, entry_time, exit_time,
  entry_price, stop_loss, take_profit, exit_price, lot_size, risk_amount, commission_swap,
  pips, mae_pips, mfe_pips, rr_ratio, outcome, net_pnl, setup_tags, emotion,
  rule_risk_under_1pct, rule_no_news, rule_daily_dd_safe, rule_followed_plan, rule_no_revenge,
  discipline_grade, notes, review_notes
) VALUES (
  '22222222-2222-4222-8222-222222220020', '#TR-2026-020', '11111111-1111-4111-8111-111111111101', 'GBPUSD', 'BUY',
  'London-NY Overlap', '2026-12-07T19:10:00+07:00', '2026-12-07T20:20:00+07:00',
  1.264, 1.262, 1.2682, 1.262,
  1.95, 390, -4.5,
  -20, -20, 8, -1, 'loss', -390,
  ARRAY['Supply & Demand']::text[], 'Ragu-ragu',
  true, true, true, true, true,
  'A', 'FVG H1 ditembus impulsif sesi NY', 'Berhenti trading hari itu sesuai batas harian pribadi.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.trades (
  id, trade_code, account_id, pair, direction, session, entry_time, exit_time,
  entry_price, stop_loss, take_profit, exit_price, lot_size, risk_amount, commission_swap,
  pips, mae_pips, mfe_pips, rr_ratio, outcome, net_pnl, setup_tags, emotion,
  rule_risk_under_1pct, rule_no_news, rule_daily_dd_safe, rule_followed_plan, rule_no_revenge,
  discipline_grade, notes, review_notes
) VALUES (
  '22222222-2222-4222-8222-222222220019', '#TR-2026-019', '11111111-1111-4111-8111-111111111102', 'NAS100', 'BUY',
  'New York Open', '2026-12-11T21:00:00+07:00', '2026-12-11T23:05:00+07:00',
  21120, 21075, 21220, 21220,
  0.4, 180, -2.5,
  100, -12, 112, 2.22, 'win', 400,
  ARRAY['Momentum Candle', 'Break of Structure']::text[], 'Tenang & Disiplin',
  true, true, true, true, true,
  'A+', 'Retest OB M15 setelah pembukaan Wall Street', 'Eksekusi konsisten.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.trades (
  id, trade_code, account_id, pair, direction, session, entry_time, exit_time,
  entry_price, stop_loss, take_profit, exit_price, lot_size, risk_amount, commission_swap,
  pips, mae_pips, mfe_pips, rr_ratio, outcome, net_pnl, setup_tags, emotion,
  rule_risk_under_1pct, rule_no_news, rule_daily_dd_safe, rule_followed_plan, rule_no_revenge,
  discipline_grade, notes, review_notes
) VALUES (
  '22222222-2222-4222-8222-222222220018', '#TR-2026-018', '11111111-1111-4111-8111-111111111103', 'XAUUSD', 'BUY',
  'London Open', '2026-12-11T14:40:00+07:00', '2026-12-11T17:20:00+07:00',
  2662, 2655, 2676.8, 2676.8,
  0.42, 294, -2,
  148, -9, 155, 2.12, 'win', 625,
  ARRAY['Retest Break of Structure']::text[], 'Percaya Diri',
  true, true, true, true, true,
  'A', 'Sweep low Asia pembukaan London', 'Setup favorit pada emas.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.trades (
  id, trade_code, account_id, pair, direction, session, entry_time, exit_time,
  entry_price, stop_loss, take_profit, exit_price, lot_size, risk_amount, commission_swap,
  pips, mae_pips, mfe_pips, rr_ratio, outcome, net_pnl, setup_tags, emotion,
  rule_risk_under_1pct, rule_no_news, rule_daily_dd_safe, rule_followed_plan, rule_no_revenge,
  discipline_grade, notes, review_notes
) VALUES (
  '22222222-2222-4222-8222-222222220017', '#TR-2026-017', '11111111-1111-4111-8111-111111111101', 'XAUUSD', 'SELL',
  'London-NY Overlap', '2026-12-10T19:45:00+07:00', '2026-12-10T22:10:00+07:00',
  2690, 2698, 2673, 2673,
  0.3, 220, -3.5,
  170, -15, 185, 2.12, 'win', 465,
  ARRAY['Supply & Demand']::text[], 'Tenang & Disiplin',
  true, true, true, true, true,
  'A', 'Rejeksi supply HTF + konfirmasi bearish engulfing', 'Target tercapai sebelum sesi tutup.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.trades (
  id, trade_code, account_id, pair, direction, session, entry_time, exit_time,
  entry_price, stop_loss, take_profit, exit_price, lot_size, risk_amount, commission_swap,
  pips, mae_pips, mfe_pips, rr_ratio, outcome, net_pnl, setup_tags, emotion,
  rule_risk_under_1pct, rule_no_news, rule_daily_dd_safe, rule_followed_plan, rule_no_revenge,
  discipline_grade, notes, review_notes
) VALUES (
  '22222222-2222-4222-8222-222222220016', '#TR-2026-016', '11111111-1111-4111-8111-111111111103', 'EURUSD', 'BUY',
  'London Open', '2026-12-10T15:05:00+07:00', '2026-12-10T16:30:00+07:00',
  1.051, 1.0496, 1.054, 1.054,
  0.8, 112, -2.5,
  30, -4, 33, 2.14, 'win', 240,
  ARRAY['Supply & Demand']::text[], 'Tenang & Disiplin',
  true, true, true, true, true,
  'A', 'Trade pembuka akun The5ers High Stakes', 'Awal yang disiplin.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.trades (
  id, trade_code, account_id, pair, direction, session, entry_time, exit_time,
  entry_price, stop_loss, take_profit, exit_price, lot_size, risk_amount, commission_swap,
  pips, mae_pips, mfe_pips, rr_ratio, outcome, net_pnl, setup_tags, emotion,
  rule_risk_under_1pct, rule_no_news, rule_daily_dd_safe, rule_followed_plan, rule_no_revenge,
  discipline_grade, notes, review_notes
) VALUES (
  '22222222-2222-4222-8222-222222220015', '#TR-2026-015', '11111111-1111-4111-8111-111111111102', 'GBPUSD', 'SELL',
  'Asia', '2026-12-10T09:00:00+07:00', '2026-12-10T10:45:00+07:00',
  1.274, 1.2762, 1.2696, 1.2762,
  2, 440, -5,
  -22, -22, 5, -1, 'loss', -440,
  ARRAY['Break of Structure']::text[], 'FOMO',
  true, true, true, false, true,
  'C', 'Volatilitas sesi Asia rendah, terkena stop hunt', 'Kurangi frekuensi trade GBPUSD pada sesi Asia.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.trades (
  id, trade_code, account_id, pair, direction, session, entry_time, exit_time,
  entry_price, stop_loss, take_profit, exit_price, lot_size, risk_amount, commission_swap,
  pips, mae_pips, mfe_pips, rr_ratio, outcome, net_pnl, setup_tags, emotion,
  rule_risk_under_1pct, rule_no_news, rule_daily_dd_safe, rule_followed_plan, rule_no_revenge,
  discipline_grade, notes, review_notes
) VALUES (
  '22222222-2222-4222-8222-222222220014', '#TR-2026-014', '11111111-1111-4111-8111-111111111101', 'EURUSD', 'SELL',
  'London Open', '2026-12-09T14:25:00+07:00', '2026-12-09T17:10:00+07:00',
  1.0558, 1.0574, 1.0522, 1.0522,
  1.6, 256, -4,
  36, -5, 38, 2.25, 'win', 575,
  ARRAY['Retest Break of Structure', 'Supply & Demand']::text[], 'Tenang & Disiplin',
  true, true, true, true, true,
  'A+', 'Sweep high sesi Asia pada EURUSD', 'Konfluensi sangat solid.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.trades (
  id, trade_code, account_id, pair, direction, session, entry_time, exit_time,
  entry_price, stop_loss, take_profit, exit_price, lot_size, risk_amount, commission_swap,
  pips, mae_pips, mfe_pips, rr_ratio, outcome, net_pnl, setup_tags, emotion,
  rule_risk_under_1pct, rule_no_news, rule_daily_dd_safe, rule_followed_plan, rule_no_revenge,
  discipline_grade, notes, review_notes
) VALUES (
  '22222222-2222-4222-8222-222222220013', '#TR-2026-013', '11111111-1111-4111-8111-111111111103', 'GBPUSD', 'BUY',
  'London-NY Overlap', '2026-12-09T19:30:00+07:00', '2026-12-09T20:20:00+07:00',
  1.275, 1.2736, 1.278, 1.2736,
  1.5, 210, -3.5,
  -14, -14, 4, -1, 'loss', -210,
  ARRAY['Momentum Candle']::text[], 'Ragu-ragu',
  true, true, true, true, true,
  'B', 'OB M15 gagal menahan tekanan jual dolar', 'Loss sesuai risiko rencana.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.trades (
  id, trade_code, account_id, pair, direction, session, entry_time, exit_time,
  entry_price, stop_loss, take_profit, exit_price, lot_size, risk_amount, commission_swap,
  pips, mae_pips, mfe_pips, rr_ratio, outcome, net_pnl, setup_tags, emotion,
  rule_risk_under_1pct, rule_no_news, rule_daily_dd_safe, rule_followed_plan, rule_no_revenge,
  discipline_grade, notes, review_notes
) VALUES (
  '22222222-2222-4222-8222-222222220012', '#TR-2026-012', '11111111-1111-4111-8111-111111111102', 'XAUUSD', 'BUY',
  'London Open', '2026-12-08T14:45:00+07:00', '2026-12-08T18:10:00+07:00',
  2638, 2631, 2652, 2652,
  0.4, 280, -2.8,
  140, -10, 148, 2, 'win', 310,
  ARRAY['Retest Break of Structure', 'Momentum Candle']::text[], 'Tenang & Disiplin',
  true, true, true, true, true,
  'A', 'Rejeksi likuiditas bawah sesi London', 'Eksekusi tepat waktu.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.trades (
  id, trade_code, account_id, pair, direction, session, entry_time, exit_time,
  entry_price, stop_loss, take_profit, exit_price, lot_size, risk_amount, commission_swap,
  pips, mae_pips, mfe_pips, rr_ratio, outcome, net_pnl, setup_tags, emotion,
  rule_risk_under_1pct, rule_no_news, rule_daily_dd_safe, rule_followed_plan, rule_no_revenge,
  discipline_grade, notes, review_notes
) VALUES (
  '22222222-2222-4222-8222-222222220011', '#TR-2026-011', '11111111-1111-4111-8111-111111111101', 'USDJPY', 'BUY',
  'Asia', '2026-12-08T08:15:00+07:00', '2026-12-08T11:30:00+07:00',
  150.25, 150, 150.75, 150.75,
  1, 160, -3,
  50, -4, 55, 2, 'win', 320,
  ARRAY['Break of Structure']::text[], 'Percaya Diri',
  true, true, true, true, true,
  'A', 'Breakout struktur Tokyo Open', 'Bersih dan konsisten.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.trades (
  id, trade_code, account_id, pair, direction, session, entry_time, exit_time,
  entry_price, stop_loss, take_profit, exit_price, lot_size, risk_amount, commission_swap,
  pips, mae_pips, mfe_pips, rr_ratio, outcome, net_pnl, setup_tags, emotion,
  rule_risk_under_1pct, rule_no_news, rule_daily_dd_safe, rule_followed_plan, rule_no_revenge,
  discipline_grade, notes, review_notes
) VALUES (
  '22222222-2222-4222-8222-222222220010', '#TR-2026-010', '11111111-1111-4111-8111-111111111101', 'NAS100', 'SELL',
  'New York Open', '2026-12-04T20:30:00+07:00', '2026-12-04T21:15:00+07:00',
  21380, 21440, 21250, 21440,
  0.6, 360, -2.4,
  -60, -60, 12, -1, 'loss', -360,
  ARRAY['Supply & Demand']::text[], 'Revenge',
  true, true, true, false, false,
  'D', 'Mencoba menangkap pucuk di indeks kuat', 'Jangan pernah short indeks saat tren H4 sangat bullish.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.trades (
  id, trade_code, account_id, pair, direction, session, entry_time, exit_time,
  entry_price, stop_loss, take_profit, exit_price, lot_size, risk_amount, commission_swap,
  pips, mae_pips, mfe_pips, rr_ratio, outcome, net_pnl, setup_tags, emotion,
  rule_risk_under_1pct, rule_no_news, rule_daily_dd_safe, rule_followed_plan, rule_no_revenge,
  discipline_grade, notes, review_notes
) VALUES (
  '22222222-2222-4222-8222-222222220009', '#TR-2026-009', '11111111-1111-4111-8111-111111111102', 'EURUSD', 'BUY',
  'London Open', '2026-12-04T14:50:00+07:00', '2026-12-04T16:40:00+07:00',
  1.0505, 1.049, 1.0535, 1.049,
  2.1, 320, -3,
  -15, -15, 4, -1, 'loss', -320,
  ARRAY['Supply & Demand']::text[], 'Ragu-ragu',
  true, true, true, true, true,
  'B', 'FVG H1 gagal menahan tekanan rilis NFP', 'Hindari entry mendekati data tenaga kerja AS.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.trades (
  id, trade_code, account_id, pair, direction, session, entry_time, exit_time,
  entry_price, stop_loss, take_profit, exit_price, lot_size, risk_amount, commission_swap,
  pips, mae_pips, mfe_pips, rr_ratio, outcome, net_pnl, setup_tags, emotion,
  rule_risk_under_1pct, rule_no_news, rule_daily_dd_safe, rule_followed_plan, rule_no_revenge,
  discipline_grade, notes, review_notes
) VALUES (
  '22222222-2222-4222-8222-222222220008', '#TR-2026-008', '11111111-1111-4111-8111-111111111102', 'USDJPY', 'SELL',
  'Asia', '2026-12-04T09:15:00+07:00', '2026-12-04T10:25:00+07:00',
  149.9, 150.15, 149.4, 150.15,
  1.2, 225, -3,
  -25, -25, 6, -1, 'loss', -225,
  ARRAY['Momentum Candle']::text[], 'Ragu-ragu',
  true, true, true, true, true,
  'B', 'OB M15 ditembus news Jepang minor', 'Catat jadwal rilis ekonomi Asia.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.trades (
  id, trade_code, account_id, pair, direction, session, entry_time, exit_time,
  entry_price, stop_loss, take_profit, exit_price, lot_size, risk_amount, commission_swap,
  pips, mae_pips, mfe_pips, rr_ratio, outcome, net_pnl, setup_tags, emotion,
  rule_risk_under_1pct, rule_no_news, rule_daily_dd_safe, rule_followed_plan, rule_no_revenge,
  discipline_grade, notes, review_notes
) VALUES (
  '22222222-2222-4222-8222-222222220007', '#TR-2026-007', '11111111-1111-4111-8111-111111111101', 'XAUUSD', 'BUY',
  'London-NY Overlap', '2026-12-03T19:20:00+07:00', '2026-12-03T22:00:00+07:00',
  2639, 2632, 2655, 2655,
  0.45, 315, -3,
  160, -8, 170, 2.29, 'win', 720,
  ARRAY['Supply & Demand', 'Momentum Candle']::text[], 'Tenang & Disiplin',
  true, true, true, true, true,
  'A+', 'Mitigasi FVG H1 overlap London-NY', 'Momentum sangat kuat sesuai bias harian.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.trades (
  id, trade_code, account_id, pair, direction, session, entry_time, exit_time,
  entry_price, stop_loss, take_profit, exit_price, lot_size, risk_amount, commission_swap,
  pips, mae_pips, mfe_pips, rr_ratio, outcome, net_pnl, setup_tags, emotion,
  rule_risk_under_1pct, rule_no_news, rule_daily_dd_safe, rule_followed_plan, rule_no_revenge,
  discipline_grade, notes, review_notes
) VALUES (
  '22222222-2222-4222-8222-222222220006', '#TR-2026-006', '11111111-1111-4111-8111-111111111102', 'GBPUSD', 'BUY',
  'London Open', '2026-12-03T14:35:00+07:00', '2026-12-03T16:40:00+07:00',
  1.2665, 1.265, 1.2698, 1.2698,
  1.2, 180, -3.5,
  33, -4, 36, 2.2, 'win', 250,
  ARRAY['Retest Break of Structure']::text[], 'Tenang & Disiplin',
  true, true, true, true, true,
  'A', 'Sweep low Asia sesi London', 'Sangat rapi.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.trades (
  id, trade_code, account_id, pair, direction, session, entry_time, exit_time,
  entry_price, stop_loss, take_profit, exit_price, lot_size, risk_amount, commission_swap,
  pips, mae_pips, mfe_pips, rr_ratio, outcome, net_pnl, setup_tags, emotion,
  rule_risk_under_1pct, rule_no_news, rule_daily_dd_safe, rule_followed_plan, rule_no_revenge,
  discipline_grade, notes, review_notes
) VALUES (
  '22222222-2222-4222-8222-222222220005', '#TR-2026-005', '11111111-1111-4111-8111-111111111101', 'EURUSD', 'SELL',
  'Asia', '2026-12-03T08:45:00+07:00', '2026-12-03T10:15:00+07:00',
  1.0502, 1.0518, 1.0468, 1.0518,
  1.25, 200, -3,
  -16, -16, 7, -1, 'loss', -200,
  ARRAY['Break of Structure']::text[], 'Ragu-ragu',
  true, true, true, true, true,
  'B', 'Range Asia menyempit dan sweep SL', 'Risiko dikendalikan dengan baik.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.trades (
  id, trade_code, account_id, pair, direction, session, entry_time, exit_time,
  entry_price, stop_loss, take_profit, exit_price, lot_size, risk_amount, commission_swap,
  pips, mae_pips, mfe_pips, rr_ratio, outcome, net_pnl, setup_tags, emotion,
  rule_risk_under_1pct, rule_no_news, rule_daily_dd_safe, rule_followed_plan, rule_no_revenge,
  discipline_grade, notes, review_notes
) VALUES (
  '22222222-2222-4222-8222-222222220004', '#TR-2026-004', '11111111-1111-4111-8111-111111111101', 'XAUUSD', 'BUY',
  'London Open', '2026-12-02T14:20:00+07:00', '2026-12-02T17:10:00+07:00',
  2630, 2623.5, 2644, 2644,
  0.4, 260, -2.8,
  140, -7, 148, 2.15, 'win', 560,
  ARRAY['Retest Break of Structure', 'Supply & Demand']::text[], 'Tenang & Disiplin',
  true, true, true, true, true,
  'A+', 'Hari pertama FTMO 100K Phase 1', 'Pembukaan challenge yang sangat tenang dan disiplin.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.trades (
  id, trade_code, account_id, pair, direction, session, entry_time, exit_time,
  entry_price, stop_loss, take_profit, exit_price, lot_size, risk_amount, commission_swap,
  pips, mae_pips, mfe_pips, rr_ratio, outcome, net_pnl, setup_tags, emotion,
  rule_risk_under_1pct, rule_no_news, rule_daily_dd_safe, rule_followed_plan, rule_no_revenge,
  discipline_grade, notes, review_notes
) VALUES (
  '22222222-2222-4222-8222-222222220003', '#TR-2026-003', '11111111-1111-4111-8111-111111111101', 'GBPUSD', 'SELL',
  'New York Open', '2026-12-02T20:10:00+07:00', '2026-12-02T21:15:00+07:00',
  1.2645, 1.2665, 1.2605, 1.2665,
  1.8, 360, -4,
  -20, -20, 5, -1, 'loss', -360,
  ARRAY['Supply & Demand']::text[], 'FOMO',
  true, true, true, false, true,
  'C', 'Overtrade setelah profit sesi London', 'Berhenti setelah target harian sesi London tercapai.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.trades (
  id, trade_code, account_id, pair, direction, session, entry_time, exit_time,
  entry_price, stop_loss, take_profit, exit_price, lot_size, risk_amount, commission_swap,
  pips, mae_pips, mfe_pips, rr_ratio, outcome, net_pnl, setup_tags, emotion,
  rule_risk_under_1pct, rule_no_news, rule_daily_dd_safe, rule_followed_plan, rule_no_revenge,
  discipline_grade, notes, review_notes
) VALUES (
  '22222222-2222-4222-8222-222222220002', '#TR-2026-002', '11111111-1111-4111-8111-111111111102', 'EURUSD', 'SELL',
  'London Open', '2026-12-02T15:15:00+07:00', '2026-12-02T16:50:00+07:00',
  1.0522, 1.0537, 1.049, 1.049,
  1.1, 165, -3,
  32, -5, 34, 2.13, 'win', 250,
  ARRAY['Break of Structure']::text[], 'Percaya Diri',
  true, true, true, true, true,
  'A', 'BOS bearish bersih di M15', 'Sesuai rencana.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.trades (
  id, trade_code, account_id, pair, direction, session, entry_time, exit_time,
  entry_price, stop_loss, take_profit, exit_price, lot_size, risk_amount, commission_swap,
  pips, mae_pips, mfe_pips, rr_ratio, outcome, net_pnl, setup_tags, emotion,
  rule_risk_under_1pct, rule_no_news, rule_daily_dd_safe, rule_followed_plan, rule_no_revenge,
  discipline_grade, notes, review_notes
) VALUES (
  '22222222-2222-4222-8222-222222220001', '#TR-2026-001', '11111111-1111-4111-8111-111111111101', 'USDJPY', 'BUY',
  'London-NY Overlap', '2026-12-02T19:00:00+07:00', '2026-12-02T19:55:00+07:00',
  149.7, 149.5, 150.15, 149.5,
  1, 185, -2.5,
  -20, -20, 6, -1, 'loss', -185,
  ARRAY['Momentum Candle']::text[], 'Ragu-ragu',
  true, true, true, true, true,
  'B', 'Reaksi lemah pada order block USDJPY', 'Evaluasi kembali momentum dolar saat sesi NY.'
) ON CONFLICT (id) DO NOTHING;
