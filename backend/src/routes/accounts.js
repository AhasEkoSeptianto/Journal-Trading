const express = require('express');
const router = express.Router();
const store = require('../services/store');
const { enrichAccount, getReferenceTimestamp } = require('../services/metrics');

router.get('/', async (_req, res, next) => {
  try {
    const [accounts, trades] = await Promise.all([
      store.listAccounts(),
      store.listTrades(),
    ]);
    const refTs = getReferenceTimestamp(trades);
    const enriched = accounts.map((a) => enrichAccount(a, trades, refTs));
    res.json({ accounts: enriched, data_source: store.getDataSource() });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const account = await store.getAccountByIdOrSlug(req.params.id);
    if (!account) {
      return res.status(404).json({ error: 'Akun prop firm tidak ditemukan' });
    }
    const trades = await store.listTrades();
    const refTs = getReferenceTimestamp(trades);
    const enriched = enrichAccount(account, trades, refTs);
    const accountTrades = trades
      .filter((t) => t.account_id === account.id)
      .map((t) => ({
        ...t,
        account_name: account.name,
        account_slug: account.slug,
        account_phase: account.phase,
      }));
    res.json({
      account: enriched,
      trades: accountTrades,
      data_source: store.getDataSource(),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    if (!req.body?.name) {
      return res.status(400).json({ error: 'Nama akun wajib diisi' });
    }
    const created = await store.createAccount(req.body);
    const trades = await store.listTrades();
    const enriched = enrichAccount(created, trades, getReferenceTimestamp(trades));
    res.status(201).json({ account: enriched });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const updated = await store.updateAccount(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ error: 'Akun prop firm tidak ditemukan' });
    }
    const trades = await store.listTrades();
    const enriched = enrichAccount(updated, trades, getReferenceTimestamp(trades));
    res.json({ account: enriched });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await store.deleteAccount(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Akun prop firm tidak ditemukan' });
    }
    res.json({ deleted: true, id: deleted.id, name: deleted.name });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
