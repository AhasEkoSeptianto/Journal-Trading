const fs = require('fs');
const path = require('path');
const { seedAccounts, seedTrades } = require('../src/data/seedData');

function sqlStr(val) {
  if (val === null || val === undefined) return 'NULL';
  return "'" + String(val).replace(/'/g, "''") + "'";
}

function sqlArr(arr) {
  if (!Array.isArray(arr) || arr.length === 0) return "'{}'::text[]";
  return 'ARRAY[' + arr.map(sqlStr).join(', ') + ']::text[]';
}

const lines = [];
lines.push('-- ============================================================');
lines.push('-- JurnalProp — Supabase Seed Data (Desember 2026)');
lines.push('-- Generated automatically by backend/scripts/generateSeedSql.js');
lines.push('-- ============================================================');
lines.push('');
lines.push('-- 1. Seed Prop Firm Accounts');
for (const a of seedAccounts) {
  lines.push(`INSERT INTO public.prop_accounts (
  id, slug, name, firm, account_number, server, leverage, phase, stage_label, status,
  initial_balance, profit_target_pct, daily_dd_limit_pct, max_loss_limit_pct, profit_split_pct,
  min_trading_days, historical_max_loss, started_at, reset_time_label, notes
) VALUES (
  ${sqlStr(a.id)}, ${sqlStr(a.slug)}, ${sqlStr(a.name)}, ${sqlStr(a.firm)}, ${sqlStr(a.account_number)},
  ${sqlStr(a.server)}, ${sqlStr(a.leverage)}, ${sqlStr(a.phase)}, ${sqlStr(a.stage_label)}, ${sqlStr(a.status)},
  ${a.initial_balance}, ${a.profit_target_pct}, ${a.daily_dd_limit_pct}, ${a.max_loss_limit_pct}, ${a.profit_split_pct},
  ${a.min_trading_days}, ${a.historical_max_loss}, ${sqlStr(a.started_at)}, ${sqlStr(a.reset_time_label)}, ${sqlStr(a.notes)}
) ON CONFLICT (id) DO NOTHING;`);
  lines.push('');
}

lines.push('-- 2. Seed 38 Trades (Desember 2026)');
for (const t of seedTrades) {
  lines.push(`INSERT INTO public.trades (
  id, trade_code, account_id, pair, direction, session, entry_time, exit_time,
  entry_price, stop_loss, take_profit, exit_price, lot_size, risk_amount, commission_swap,
  pips, mae_pips, mfe_pips, rr_ratio, outcome, net_pnl, setup_tags, emotion,
  rule_risk_under_1pct, rule_no_news, rule_daily_dd_safe, rule_followed_plan, rule_no_revenge,
  discipline_grade, notes, review_notes
) VALUES (
  ${sqlStr(t.id)}, ${sqlStr(t.trade_code)}, ${sqlStr(t.account_id)}, ${sqlStr(t.pair)}, ${sqlStr(t.direction)},
  ${sqlStr(t.session)}, ${sqlStr(t.entry_time)}, ${sqlStr(t.exit_time)},
  ${t.entry_price}, ${t.stop_loss}, ${t.take_profit}, ${t.exit_price === null ? 'NULL' : t.exit_price},
  ${t.lot_size}, ${t.risk_amount}, ${t.commission_swap},
  ${t.pips}, ${t.mae_pips}, ${t.mfe_pips}, ${t.rr_ratio}, ${sqlStr(t.outcome)}, ${t.net_pnl},
  ${sqlArr(t.setup_tags)}, ${sqlStr(t.emotion)},
  ${t.rule_risk_under_1pct}, ${t.rule_no_news}, ${t.rule_daily_dd_safe}, ${t.rule_followed_plan}, ${t.rule_no_revenge},
  ${sqlStr(t.discipline_grade)}, ${sqlStr(t.notes)}, ${sqlStr(t.review_notes)}
) ON CONFLICT (id) DO NOTHING;`);
  lines.push('');
}

const outPath = path.resolve(__dirname, '../../supabase/seed.sql');
fs.writeFileSync(outPath, lines.join('\n'), 'utf8');
console.log(`Generated ${outPath} with ${seedAccounts.length} accounts and ${seedTrades.length} trades.`);
