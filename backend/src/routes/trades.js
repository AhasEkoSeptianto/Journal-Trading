const express = require('express');
const router = express.Router();
const store = require('../services/store');

function csvEscape(val) {
  const s = String(val ?? '');
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

router.get('/export/csv', async (req, res, next) => {
  try {
    const [accounts, trades] = await Promise.all([
      store.listAccounts(),
      store.listTrades({
        account_id: req.query.account_id,
        outcome: req.query.outcome,
        pair: req.query.pair,
        search: req.query.search,
      }),
    ]);
    const accountMap = new Map(accounts.map((a) => [a.id, a]));

    const header = [
      'Kode Trade',
      'Waktu Entry',
      'Pair',
      'Arah',
      'Sesi',
      'Akun',
      'Fase',
      'Entry',
      'Stop Loss',
      'Take Profit',
      'Exit',
      'Lot',
      'R:R',
      'Hasil',
      'Net PnL (USD)',
      'Setup',
      'Emosi',
      'Grade Disiplin',
      'Catatan',
    ];

    const rows = trades.map((t) => {
      const acc = accountMap.get(t.account_id);
      return [
        t.trade_code,
        t.entry_time,
        t.pair,
        t.direction,
        t.session,
        acc?.name || '',
        acc?.phase || '',
        t.entry_price,
        t.stop_loss,
        t.take_profit,
        t.exit_price ?? '',
        t.lot_size,
        t.rr_ratio,
        t.outcome,
        t.net_pnl,
        (t.setup_tags || []).join(' | '),
        t.emotion,
        t.discipline_grade,
        t.notes,
      ]
        .map(csvEscape)
        .join(',');
    });

    const csv = [header.join(','), ...rows].join('\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="jurnalprop-export.csv"'
    );
    res.send('\uFEFF' + csv);
  } catch (err) {
    next(err);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const accounts = await store.listAccounts();
    const accountMap = new Map(accounts.map((a) => [a.id, a]));

    let accountIdFilter = req.query.account_id;
    if (accountIdFilter && accountIdFilter !== 'all') {
      const matched = accounts.find(
        (a) => a.id === accountIdFilter || a.slug === accountIdFilter
      );
      accountIdFilter = matched ? matched.id : '__none__';
    } else {
      accountIdFilter = undefined;
    }

    let trades = await store.listTrades({
      account_id: accountIdFilter === '__none__' ? undefined : accountIdFilter,
      outcome: req.query.outcome && req.query.outcome !== 'all' ? req.query.outcome : undefined,
      pair: req.query.pair || undefined,
      session: req.query.session && req.query.session !== 'all' ? req.query.session : undefined,
      search: req.query.search || undefined,
    });

    if (accountIdFilter === '__none__') trades = [];

    const phaseFilter = req.query.phase;
    let enriched = trades.map((t) => {
      const acc = accountMap.get(t.account_id);
      return {
        ...t,
        account_name: acc?.name || 'Unknown',
        account_slug: acc?.slug || 'unknown',
        account_phase: acc?.phase || 'challenge',
        account_initial_balance: Number(acc?.initial_balance || 100000),
      };
    });

    if (phaseFilter && phaseFilter !== 'all') {
      enriched = enriched.filter((t) => t.account_phase === phaseFilter);
    }

    res.json({ trades: enriched, total: enriched.length, data_source: store.getDataSource() });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const trade = await store.getTradeById(req.params.id);
    if (!trade) {
      return res.status(404).json({ error: 'Transaksi tidak ditemukan' });
    }
    const account = await store.getAccountByIdOrSlug(trade.account_id);
    res.json({
      trade: {
        ...trade,
        account_name: account?.name || 'Unknown',
        account_slug: account?.slug || 'unknown',
        account_phase: account?.phase || 'challenge',
        account_stage_label: account?.stage_label || 'Phase 1',
        account_initial_balance: Number(account?.initial_balance || 100000),
      },
      data_source: store.getDataSource(),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    if (!req.body?.pair || !req.body?.account_id) {
      return res.status(400).json({ error: 'Pair dan akun prop firm wajib diisi' });
    }
    const created = await store.createTrade(req.body);
    const account = await store.getAccountByIdOrSlug(created.account_id);
    res.status(201).json({
      trade: {
        ...created,
        account_name: account?.name || 'Unknown',
        account_slug: account?.slug || 'unknown',
        account_phase: account?.phase || 'challenge',
      },
    });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const updated = await store.updateTrade(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ error: 'Transaksi tidak ditemukan' });
    }
    const account = await store.getAccountByIdOrSlug(updated.account_id);
    res.json({
      trade: {
        ...updated,
        account_name: account?.name || 'Unknown',
        account_slug: account?.slug || 'unknown',
        account_phase: account?.phase || 'challenge',
      },
    });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const ok = await store.deleteTrade(req.params.id);
    if (!ok) {
      return res.status(404).json({ error: 'Transaksi tidak ditemukan' });
    }
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
