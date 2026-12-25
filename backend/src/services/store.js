const crypto = require('crypto');
const { supabase, isSupabaseConfigured } = require('../config/supabase');
const { seedAccounts, seedTrades } = require('../data/seedData');

// In-memory demo store (dipakai otomatis jika SUPABASE_URL / KEY belum diisi)
let memoryAccounts = seedAccounts.map((a) => ({
  ...a,
  created_at: `${a.started_at}T08:00:00+07:00`,
  updated_at: '2026-12-24T14:30:00+07:00',
}));

let memoryTrades = seedTrades.map((t) => ({
  ...t,
  created_at: t.entry_time,
  updated_at: t.exit_time || t.entry_time,
}));

function getDataSource() {
  return isSupabaseConfigured ? 'supabase' : 'memory-demo';
}

function getNextTradeCode(existingTrades) {
  let maxNum = 0;
  for (const t of existingTrades) {
    const match = String(t.trade_code || '').match(/(\d+)$/);
    if (match) {
      maxNum = Math.max(maxNum, parseInt(match[1], 10));
    }
  }
  const year = new Date().getFullYear();
  return `#TR-${year}-${String(maxNum + 1).padStart(3, '0')}`;
}

function computeDisciplineGrade(flags) {
  const values = [
    flags.rule_risk_under_1pct,
    flags.rule_no_news,
    flags.rule_daily_dd_safe,
    flags.rule_followed_plan,
    flags.rule_no_revenge,
  ];
  const score = values.filter(Boolean).length;
  if (score === 5) return 'A+';
  if (score === 4) return 'A';
  if (score === 3) return 'B';
  if (score === 2) return 'C';
  return 'D';
}

// ---------- ACCOUNTS ----------
async function listAccounts() {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('prop_accounts')
      .select('*')
      .order('created_at', { ascending: true });
    if (error) throw error;
    return data || [];
  }
  return [...memoryAccounts];
}

async function getAccountByIdOrSlug(idOrSlug) {
  const accounts = await listAccounts();
  return (
    accounts.find((a) => a.id === idOrSlug || a.slug === idOrSlug) || null
  );
}

async function createAccount(payload) {
  const slugBase = String(payload.name || payload.firm || 'akun')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const slug = `${slugBase}-${Date.now().toString(36).slice(-4)}`;
  const record = {
    id: crypto.randomUUID(),
    slug,
    name: String(payload.name).trim(),
    firm: String(payload.firm || payload.name.split(' ')[0] || 'Prop Firm').trim(),
    account_number:
      String(payload.account_number || `#ACC-${Math.floor(100000 + Math.random() * 900000)}`).trim(),
    server: String(payload.server || 'PropFirm-MT5').trim(),
    leverage: String(payload.leverage || '1:100').trim(),
    phase: payload.phase === 'funded' ? 'funded' : 'challenge',
    stage_label:
      String(payload.stage_label || (payload.phase === 'funded' ? 'Funded' : 'Phase 1')).trim(),
    status: payload.status || 'active',
    initial_balance: Number(payload.initial_balance) || 50000,
    profit_target_pct:
      payload.phase === 'funded' ? 0 : Number(payload.profit_target_pct ?? 10),
    daily_dd_limit_pct: Number(payload.daily_dd_limit_pct ?? 5),
    max_loss_limit_pct: Number(payload.max_loss_limit_pct ?? 10),
    profit_split_pct: Number(payload.profit_split_pct ?? 80),
    min_trading_days: Number(payload.min_trading_days ?? 4),
    historical_max_loss: Number(payload.historical_max_loss ?? 0),
    started_at: payload.started_at || new Date().toISOString().slice(0, 10),
    reset_time_label:
      payload.reset_time_label || '05:00 WIB (00:00 waktu server)',
    notes: String(payload.notes || ''),
  };

  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('prop_accounts')
      .insert(record)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  const now = new Date().toISOString();
  const saved = { ...record, created_at: now, updated_at: now };
  memoryAccounts.push(saved);
  return saved;
}

async function updateAccount(idOrSlug, payload) {
  const existing = await getAccountByIdOrSlug(idOrSlug);
  if (!existing) return null;

  const allowed = [
    'name',
    'firm',
    'account_number',
    'server',
    'leverage',
    'phase',
    'stage_label',
    'status',
    'initial_balance',
    'profit_target_pct',
    'daily_dd_limit_pct',
    'max_loss_limit_pct',
    'profit_split_pct',
    'min_trading_days',
    'reset_time_label',
    'notes',
  ];
  const numericFields = new Set([
    'initial_balance',
    'profit_target_pct',
    'daily_dd_limit_pct',
    'max_loss_limit_pct',
    'profit_split_pct',
    'min_trading_days',
  ]);
  const patch = {};
  for (const key of allowed) {
    if (payload[key] !== undefined) {
      patch[key] = numericFields.has(key) ? Number(payload[key]) : payload[key];
    }
  }
  if (patch.initial_balance !== undefined && (!Number.isFinite(patch.initial_balance) || patch.initial_balance <= 0)) {
    const err = new Error('Saldo awal harus lebih besar dari 0');
    err.statusCode = 400;
    throw err;
  }

  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('prop_accounts')
      .update(patch)
      .eq('id', existing.id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  const idx = memoryAccounts.findIndex((a) => a.id === existing.id);
  memoryAccounts[idx] = {
    ...memoryAccounts[idx],
    ...patch,
    updated_at: new Date().toISOString(),
  };
  return memoryAccounts[idx];
}

async function deleteAccount(idOrSlug) {
  const existing = await getAccountByIdOrSlug(idOrSlug);
  if (!existing) return null;

  if (isSupabaseConfigured) {
    const { error } = await supabase
      .from('prop_accounts')
      .delete()
      .eq('id', existing.id);
    if (error) throw error;
    return existing;
  }

  memoryAccounts = memoryAccounts.filter((a) => a.id !== existing.id);
  memoryTrades = memoryTrades.filter((t) => t.account_id !== existing.id);
  return existing;
}

// ---------- TRADES ----------
async function listTrades(filters = {}) {
  let trades;
  if (isSupabaseConfigured) {
    let query = supabase
      .from('trades')
      .select('*')
      .order('entry_time', { ascending: false });

    if (filters.account_id) query = query.eq('account_id', filters.account_id);
    if (filters.outcome) query = query.eq('outcome', filters.outcome);
    if (filters.pair) query = query.ilike('pair', `%${filters.pair}%`);
    if (filters.session) query = query.eq('session', filters.session);

    const { data, error } = await query;
    if (error) throw error;
    trades = data || [];
  } else {
    trades = [...memoryTrades].sort(
      (a, b) => new Date(b.entry_time).getTime() - new Date(a.entry_time).getTime()
    );
    if (filters.account_id) {
      trades = trades.filter((t) => t.account_id === filters.account_id);
    }
    if (filters.outcome) {
      trades = trades.filter((t) => t.outcome === filters.outcome);
    }
    if (filters.pair) {
      const q = filters.pair.toUpperCase();
      trades = trades.filter((t) => t.pair.toUpperCase().includes(q));
    }
    if (filters.session) {
      trades = trades.filter((t) => t.session === filters.session);
    }
  }

  if (filters.search) {
    const q = filters.search.toLowerCase();
    trades = trades.filter(
      (t) =>
        t.pair.toLowerCase().includes(q) ||
        t.notes.toLowerCase().includes(q) ||
        (t.trade_code || '').toLowerCase().includes(q) ||
        (t.setup_tags || []).some((tag) => tag.toLowerCase().includes(q))
    );
  }

  return trades;
}

async function getTradeById(id) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('trades')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return data;
  }
  return (
    memoryTrades.find(
      (t) => t.id === id || t.trade_code.replace('#', '') === id
    ) || null
  );
}

async function createTrade(payload) {
  const accounts = await listAccounts();
  const account = accounts.find(
    (a) => a.id === payload.account_id || a.slug === payload.account_id
  );
  if (!account) {
    const err = new Error('Akun prop firm tidak ditemukan');
    err.statusCode = 400;
    throw err;
  }

  const allTrades = await listTrades();
  const entryPrice = Number(payload.entry_price) || 0;
  const stopLoss = Number(payload.stop_loss) || 0;
  const takeProfit = Number(payload.take_profit) || 0;
  const netPnl = Number(payload.net_pnl) || 0;
  const lotSize = Number(payload.lot_size) || 0.1;

  const riskDist = Math.abs(entryPrice - stopLoss);
  const rewardDist = Math.abs(takeProfit - entryPrice);
  const computedRR =
    riskDist > 0 ? Number((rewardDist / riskDist).toFixed(2)) : 0;

  let outcome = payload.outcome;
  if (!outcome) {
    outcome = netPnl > 0 ? 'win' : netPnl < 0 ? 'loss' : 'be';
  }

  const rrRatio =
    payload.rr_ratio !== undefined
      ? Number(payload.rr_ratio)
      : outcome === 'loss'
      ? -1.0
      : outcome === 'be'
      ? 0.0
      : computedRR;

  const riskAmount =
    payload.risk_amount !== undefined
      ? Number(payload.risk_amount)
      : Number(Math.max(Math.abs(netPnl) / Math.max(Math.abs(rrRatio), 1), 100).toFixed(2));

  const flags = {
    rule_risk_under_1pct: payload.rule_risk_under_1pct ?? true,
    rule_no_news: payload.rule_no_news ?? true,
    rule_daily_dd_safe: payload.rule_daily_dd_safe ?? true,
    rule_followed_plan: payload.rule_followed_plan ?? true,
    rule_no_revenge: payload.rule_no_revenge ?? true,
  };

  const entryTime = payload.entry_time
    ? new Date(payload.entry_time).toISOString()
    : new Date().toISOString();

  const exitTime =
    payload.exit_time && outcome !== 'open'
      ? new Date(payload.exit_time).toISOString()
      : outcome !== 'open'
      ? new Date(new Date(entryTime).getTime() + 90 * 60000).toISOString()
      : null;

  const exitPrice =
    payload.exit_price !== undefined && payload.exit_price !== null
      ? Number(payload.exit_price)
      : outcome === 'win'
      ? takeProfit
      : outcome === 'loss'
      ? stopLoss
      : outcome === 'be'
      ? entryPrice
      : null;

  const record = {
    id: crypto.randomUUID(),
    trade_code: getNextTradeCode(allTrades),
    account_id: account.id,
    pair: String(payload.pair || 'XAUUSD').trim().toUpperCase(),
    direction: payload.direction === 'SELL' ? 'SELL' : 'BUY',
    session: payload.session || 'London Open',
    entry_time: entryTime,
    exit_time: exitTime,
    entry_price: entryPrice,
    stop_loss: stopLoss,
    take_profit: takeProfit,
    exit_price: exitPrice,
    lot_size: lotSize,
    risk_amount: riskAmount,
    commission_swap: Number(payload.commission_swap ?? -3.0),
    pips: Number(payload.pips ?? (outcome === 'loss' ? -20 : 40)),
    mae_pips: Number(payload.mae_pips ?? (outcome === 'loss' ? -20 : -8)),
    mfe_pips: Number(payload.mfe_pips ?? (outcome === 'win' ? 45 : 6)),
    rr_ratio: rrRatio,
    outcome,
    net_pnl: netPnl,
    setup_tags: Array.isArray(payload.setup_tags)
      ? payload.setup_tags.filter(Boolean)
      : [],
    emotion: String(payload.emotion || 'Tenang & Disiplin'),
    ...flags,
    discipline_grade: payload.discipline_grade || computeDisciplineGrade(flags),
    notes: String(payload.notes || '').trim(),
    review_notes: String(payload.review_notes || payload.notes || '').trim(),
    entry_images: Array.isArray(payload.entry_images)
      ? payload.entry_images.filter((u) => typeof u === 'string' && u.trim())
      : [],
  };

  if (isSupabaseConfigured) {
    let { data, error } = await supabase
      .from('trades')
      .insert(record)
      .select()
      .single();
    if (error && String(error.message || '').includes('entry_images')) {
      if (record.entry_images.length > 0) {
        const err = new Error(
          'Kolom entry_images belum ada di Supabase. Jalankan file supabase/migrate_entry_images.sql di SQL Editor Supabase terlebih dahulu.'
        );
        err.statusCode = 400;
        throw err;
      }
      const { entry_images: _omit, ...withoutImages } = record;
      ({ data, error } = await supabase
        .from('trades')
        .insert(withoutImages)
        .select()
        .single());
    }
    if (error) throw error;
    return data;
  }

  const now = new Date().toISOString();
  const saved = { ...record, created_at: now, updated_at: now };
  memoryTrades.unshift(saved);
  return saved;
}

async function updateTrade(id, payload) {
  const existing = await getTradeById(id);
  if (!existing) return null;

  const allowed = [
    'account_id',
    'pair',
    'direction',
    'session',
    'entry_time',
    'exit_time',
    'entry_price',
    'stop_loss',
    'take_profit',
    'exit_price',
    'lot_size',
    'risk_amount',
    'commission_swap',
    'pips',
    'mae_pips',
    'mfe_pips',
    'rr_ratio',
    'outcome',
    'net_pnl',
    'setup_tags',
    'emotion',
    'rule_risk_under_1pct',
    'rule_no_news',
    'rule_daily_dd_safe',
    'rule_followed_plan',
    'rule_no_revenge',
    'discipline_grade',
    'notes',
    'review_notes',
    'entry_images',
  ];

  const numericFields = new Set([
    'entry_price',
    'stop_loss',
    'take_profit',
    'exit_price',
    'lot_size',
    'risk_amount',
    'commission_swap',
    'pips',
    'mae_pips',
    'mfe_pips',
    'rr_ratio',
    'net_pnl',
  ]);

  const patch = {};
  for (const key of allowed) {
    if (payload[key] !== undefined) {
      if (numericFields.has(key)) {
        patch[key] = payload[key] === null || payload[key] === '' ? null : Number(payload[key]);
      } else {
        patch[key] = payload[key];
      }
    }
  }

  if (patch.account_id !== undefined) {
    const account = await getAccountByIdOrSlug(patch.account_id);
    if (!account) {
      const err = new Error('Akun prop firm tidak ditemukan');
      err.statusCode = 400;
      throw err;
    }
    patch.account_id = account.id;
  }

  if (patch.pair !== undefined) {
    patch.pair = String(patch.pair).trim().toUpperCase();
  }

  if (patch.direction !== undefined) {
    patch.direction = patch.direction === 'SELL' ? 'SELL' : 'BUY';
  }

  if (patch.entry_images !== undefined) {
    patch.entry_images = Array.isArray(patch.entry_images)
      ? patch.entry_images.filter((u) => typeof u === 'string' && u.trim())
      : [];
  }

  if (patch.entry_time) {
    patch.entry_time = new Date(patch.entry_time).toISOString();
  }
  if (patch.exit_time) {
    patch.exit_time = new Date(patch.exit_time).toISOString();
  } else if (patch.outcome === 'open') {
    patch.exit_time = null;
    patch.exit_price = null;
  }

  const mergedFlags = {
    rule_risk_under_1pct: patch.rule_risk_under_1pct ?? existing.rule_risk_under_1pct,
    rule_no_news: patch.rule_no_news ?? existing.rule_no_news,
    rule_daily_dd_safe: patch.rule_daily_dd_safe ?? existing.rule_daily_dd_safe,
    rule_followed_plan: patch.rule_followed_plan ?? existing.rule_followed_plan,
    rule_no_revenge: patch.rule_no_revenge ?? existing.rule_no_revenge,
  };
  if (!payload.discipline_grade) {
    patch.discipline_grade = computeDisciplineGrade(mergedFlags);
  }

  if (isSupabaseConfigured) {
    let { data, error } = await supabase
      .from('trades')
      .update(patch)
      .eq('id', existing.id)
      .select()
      .single();
    if (error && String(error.message || '').includes('entry_images')) {
      if ((patch.entry_images || []).length > 0) {
        const err = new Error(
          'Kolom entry_images belum ada di Supabase. Jalankan file supabase/migrate_entry_images.sql di SQL Editor Supabase terlebih dahulu.'
        );
        err.statusCode = 400;
        throw err;
      }
      const { entry_images: _omit, ...withoutImages } = patch;
      ({ data, error } = await supabase
        .from('trades')
        .update(withoutImages)
        .eq('id', existing.id)
        .select()
        .single());
    }
    if (error) throw error;
    return data;
  }

  const idx = memoryTrades.findIndex((t) => t.id === existing.id);
  memoryTrades[idx] = {
    ...memoryTrades[idx],
    ...patch,
    updated_at: new Date().toISOString(),
  };
  return memoryTrades[idx];
}

async function deleteTrade(id) {
  const existing = await getTradeById(id);
  if (!existing) return false;

  if (isSupabaseConfigured) {
    const { error } = await supabase.from('trades').delete().eq('id', existing.id);
    if (error) throw error;
    return true;
  }

  memoryTrades = memoryTrades.filter((t) => t.id !== existing.id);
  return true;
}

module.exports = {
  getDataSource,
  listAccounts,
  getAccountByIdOrSlug,
  createAccount,
  updateAccount,
  deleteAccount,
  listTrades,
  getTradeById,
  createTrade,
  updateTrade,
  deleteTrade,
};
