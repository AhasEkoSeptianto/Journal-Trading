const express = require('express');
const router = express.Router();
const store = require('../services/store');
const { buildCalendar } = require('../services/metrics');

router.get('/', async (req, res, next) => {
  try {
    const year = Math.max(2020, Math.min(2035, parseInt(req.query.year, 10) || 2026));
    const month = Math.max(1, Math.min(12, parseInt(req.query.month, 10) || 12));
    const account = req.query.account || 'all';

    const [accounts, trades] = await Promise.all([
      store.listAccounts(),
      store.listTrades(),
    ]);

    const calendar = buildCalendar(accounts, trades, year, month, account);
    res.json({ ...calendar, data_source: store.getDataSource() });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
