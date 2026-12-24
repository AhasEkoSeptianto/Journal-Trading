const express = require('express');
const router = express.Router();
const store = require('../services/store');
const { buildDashboardSummary } = require('../services/metrics');

router.get('/', async (req, res, next) => {
  try {
    const phase = ['all', 'challenge', 'funded'].includes(req.query.phase)
      ? req.query.phase
      : 'all';
    const [accounts, trades] = await Promise.all([
      store.listAccounts(),
      store.listTrades(),
    ]);
    const summary = buildDashboardSummary(accounts, trades, phase);
    res.json({ ...summary, data_source: store.getDataSource() });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
