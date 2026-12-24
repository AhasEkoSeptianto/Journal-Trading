const express = require('express');
const router = express.Router();
const store = require('../services/store');
const { buildAnalytics } = require('../services/metrics');

router.get('/', async (req, res, next) => {
  try {
    const account = req.query.account || 'all';
    const [accounts, trades] = await Promise.all([
      store.listAccounts(),
      store.listTrades(),
    ]);
    const analytics = buildAnalytics(accounts, trades, account);
    res.json({ ...analytics, data_source: store.getDataSource() });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
