function toWibDateKey(isoString) {
  const d = new Date(isoString);
  // Shift +7 hours for WIB (Asia/Jakarta)
  const wib = new Date(d.getTime() + 7 * 3600 * 1000);
  return wib.toISOString().slice(0, 10);
}

function round2(n) {
  return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
}

function getReferenceTimestamp(trades) {
  if (!trades.length) return Date.now();
  return Math.max(...trades.map((t) => new Date(t.entry_time).getTime()));
}

function enrichAccount(account, allTrades, referenceTs) {
  const accountTrades = allTrades.filter((t) => t.account_id === account.id);
  const netPnl = round2(
    accountTrades.reduce((s, t) => s + Number(t.net_pnl || 0), 0)
  );
  const initialBalance = Number(account.initial_balance);
  const equity = round2(initialBalance + netPnl);
  const returnPct =
    initialBalance > 0 ? round2((netPnl / initialBalance) * 100) : 0;

  const targetAmount = round2(
    (initialBalance * Number(account.profit_target_pct || 0)) / 100
  );
  const targetProgressPct =
    targetAmount > 0 ? round2(Math.max(0, Math.min(100, (netPnl / targetAmount) * 100))) : 0;
  const remainingToTarget = round2(Math.max(0, targetAmount - netPnl));

  const dailyDdLimit = round2(
    (initialBalance * Number(account.daily_dd_limit_pct || 5)) / 100
  );
  const maxLossLimit = round2(
    (initialBalance * Number(account.max_loss_limit_pct || 10)) / 100
  );

  // Rolling 24-hour window from reference trade timestamp
  const refTs = referenceTs ?? getReferenceTimestamp(allTrades);
  const windowStart = refTs - 24 * 3600 * 1000;
  const dailyLossUsed = round2(
    accountTrades
      .filter((t) => {
        const ts = new Date(t.entry_time).getTime();
        return ts >= windowStart && ts <= refTs && Number(t.net_pnl) < 0;
      })
      .reduce((s, t) => s + Math.abs(Number(t.net_pnl)), 0)
  );
  const dailyDdRemaining = round2(Math.max(0, dailyDdLimit - dailyLossUsed));
  const dailyDdUsedPct =
    dailyDdLimit > 0 ? round2((dailyLossUsed / dailyDdLimit) * 100) : 0;

  // Max loss tracking (peak-to-trough atau historical)
  const chronological = [...accountTrades].sort(
    (a, b) => new Date(a.entry_time).getTime() - new Date(b.entry_time).getTime()
  );
  let runningEq = initialBalance;
  let peakEq = initialBalance;
  let maxDdObserved = Number(account.historical_max_loss || 0);
  for (const t of chronological) {
    runningEq += Number(t.net_pnl || 0);
    if (runningEq > peakEq) peakEq = runningEq;
    const dd = peakEq - runningEq;
    if (dd > maxDdObserved) maxDdObserved = dd;
  }
  maxDdObserved = round2(maxDdObserved);
  const maxLossUsedPct =
    maxLossLimit > 0 ? round2((maxDdObserved / maxLossLimit) * 100) : 0;

  // Trading days count
  const activeDaysSet = new Set(accountTrades.map((t) => toWibDateKey(t.entry_time)));
  const tradingDaysCount = activeDaysSet.size;

  // Win rate & profit factor
  const closedTrades = accountTrades.filter((t) => t.outcome !== 'open');
  const wins = closedTrades.filter((t) => Number(t.net_pnl) > 0);
  const losses = closedTrades.filter((t) => Number(t.net_pnl) < 0);
  const winRate =
    closedTrades.length > 0
      ? round2((wins.length / closedTrades.length) * 100)
      : 0;
  const grossProfit = wins.reduce((s, t) => s + Number(t.net_pnl), 0);
  const grossLoss = Math.abs(losses.reduce((s, t) => s + Number(t.net_pnl), 0));
  const profitFactor =
    grossLoss > 0 ? round2(grossProfit / grossLoss) : grossProfit > 0 ? 9.99 : 0;

  // Average duration in minutes
  const durations = closedTrades
    .filter((t) => t.exit_time)
    .map((t) => (new Date(t.exit_time).getTime() - new Date(t.entry_time).getTime()) / 60000)
    .filter((m) => m > 0);
  const avgDurationMinutes =
    durations.length > 0
      ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length)
      : 0;

  // Payout calculation for funded accounts
  const payoutReady =
    account.phase === 'funded' && netPnl > 0
      ? round2((netPnl * Number(account.profit_split_pct || 80)) / 100)
      : 0;

  // Equity progression curve for account detail chart
  const dayMap = new Map();
  for (const t of chronological) {
    const dk = toWibDateKey(t.entry_time);
    dayMap.set(dk, round2((dayMap.get(dk) || 0) + Number(t.net_pnl || 0)));
  }
  const equitySeries = [
    { date: account.started_at, cumulative_pnl: 0, equity: initialBalance },
  ];
  let cum = 0;
  for (const [dk, dayPnl] of Array.from(dayMap.entries()).sort()) {
    cum = round2(cum + dayPnl);
    equitySeries.push({
      date: dk,
      cumulative_pnl: cum,
      equity: round2(initialBalance + cum),
    });
  }

  return {
    ...account,
    equity,
    net_pnl: netPnl,
    return_pct: returnPct,
    profit_target_amount: targetAmount,
    target_progress_pct: targetProgressPct,
    remaining_to_target: remainingToTarget,
    daily_dd_limit: dailyDdLimit,
    daily_dd_used: dailyLossUsed,
    daily_dd_remaining: dailyDdRemaining,
    daily_dd_used_pct: dailyDdUsedPct,
    max_loss_limit: maxLossLimit,
    max_loss_used: maxDdObserved,
    max_loss_used_pct: maxLossUsedPct,
    trading_days_count: tradingDaysCount,
    total_trades: accountTrades.length,
    win_count: wins.length,
    loss_count: losses.length,
    win_rate: winRate,
    profit_factor: profitFactor,
    avg_duration_minutes: avgDurationMinutes,
    payout_ready: payoutReady,
    equity_series: equitySeries,
  };
}

function buildDashboardSummary(accounts, trades, phaseFilter = 'all') {
  const refTs = getReferenceTimestamp(trades);
  const allEnriched = accounts.map((a) => enrichAccount(a, trades, refTs));

  const filteredAccounts =
    phaseFilter === 'all'
      ? allEnriched
      : allEnriched.filter((a) => a.phase === phaseFilter);

  const accountIds = new Set(filteredAccounts.map((a) => a.id));
  const accountMap = new Map(allEnriched.map((a) => [a.id, a]));

  const filteredTrades = trades
    .filter((t) => accountIds.has(t.account_id))
    .map((t) => ({
      ...t,
      account_name: accountMap.get(t.account_id)?.name || 'Unknown',
      account_slug: accountMap.get(t.account_id)?.slug || 'unknown',
      account_phase: accountMap.get(t.account_id)?.phase || 'challenge',
    }));

  const totalInitial = round2(
    filteredAccounts.reduce((s, a) => s + Number(a.initial_balance), 0)
  );
  const totalEquity = round2(
    filteredAccounts.reduce((s, a) => s + Number(a.equity), 0)
  );
  const netPnl = round2(totalEquity - totalInitial);
  const returnPct = totalInitial > 0 ? round2((netPnl / totalInitial) * 100) : 0;

  const closedTrades = filteredTrades.filter((t) => t.outcome !== 'open');
  const wins = closedTrades.filter((t) => Number(t.net_pnl) > 0);
  const losses = closedTrades.filter((t) => Number(t.net_pnl) < 0);
  const winRate =
    closedTrades.length > 0
      ? round2((wins.length / closedTrades.length) * 100)
      : 0;

  const grossProfit = wins.reduce((s, t) => s + Number(t.net_pnl), 0);
  const grossLoss = Math.abs(losses.reduce((s, t) => s + Number(t.net_pnl), 0));
  const profitFactor =
    grossLoss > 0 ? round2(grossProfit / grossLoss) : grossProfit > 0 ? 9.99 : 0;

  const winRRs = wins.filter((t) => Number(t.rr_ratio) > 0).map((t) => Number(t.rr_ratio));
  const avgRR =
    winRRs.length > 0
      ? round2(winRRs.reduce((a, b) => a + b, 0) / winRRs.length)
      : 0;

  const totalDdLimit = round2(
    filteredAccounts.reduce((s, a) => s + Number(a.daily_dd_limit), 0)
  );
  const totalDdUsed = round2(
    filteredAccounts.reduce((s, a) => s + Number(a.daily_dd_used), 0)
  );
  const totalDdRemaining = round2(Math.max(0, totalDdLimit - totalDdUsed));
  const totalDdUsedPct =
    totalDdLimit > 0 ? round2((totalDdUsed / totalDdLimit) * 100) : 0;

  // Daily equity curve
  const dayMap = new Map();
  for (const t of filteredTrades) {
    const dk = toWibDateKey(t.entry_time);
    dayMap.set(dk, round2((dayMap.get(dk) || 0) + Number(t.net_pnl || 0)));
  }
  const sortedDays = Array.from(dayMap.entries()).sort();
  let cumPnl = 0;
  let bestDay = { date: null, pnl: 0 };
  let worstDay = { date: null, pnl: 0 };
  const equityCurve = [];

  for (const [date, dailyPnl] of sortedDays) {
    cumPnl = round2(cumPnl + dailyPnl);
    if (bestDay.date === null || dailyPnl > bestDay.pnl) {
      bestDay = { date, pnl: dailyPnl };
    }
    if (worstDay.date === null || dailyPnl < worstDay.pnl) {
      worstDay = { date, pnl: dailyPnl };
    }
    equityCurve.push({
      date,
      daily_pnl: dailyPnl,
      cumulative_pnl: cumPnl,
      equity: round2(totalInitial + cumPnl),
    });
  }

  // Rule compliance %
  let totalChecks = 0;
  let passedChecks = 0;
  for (const t of filteredTrades) {
    const checks = [
      t.rule_risk_under_1pct,
      t.rule_no_news,
      t.rule_daily_dd_safe,
      t.rule_followed_plan,
      t.rule_no_revenge,
    ];
    totalChecks += checks.length;
    passedChecks += checks.filter(Boolean).length;
  }
  const ruleCompliancePct =
    totalChecks > 0 ? round2((passedChecks / totalChecks) * 100) : 100;

  // Best pair & best session
  const pairPnl = new Map();
  const sessionPnl = new Map();
  for (const t of filteredTrades) {
    pairPnl.set(t.pair, round2((pairPnl.get(t.pair) || 0) + Number(t.net_pnl)));
    sessionPnl.set(
      t.session,
      round2((sessionPnl.get(t.session) || 0) + Number(t.net_pnl))
    );
  }
  const bestPairEntry = Array.from(pairPnl.entries()).sort((a, b) => b[1] - a[1])[0] || [
    '-',
    0,
  ];
  const bestSessionEntry =
    Array.from(sessionPnl.entries()).sort((a, b) => b[1] - a[1])[0] || ['-', 0];

  const counts = {
    all: allEnriched.length,
    challenge: allEnriched.filter((a) => a.phase === 'challenge').length,
    funded: allEnriched.filter((a) => a.phase === 'funded').length,
  };

  return {
    filter: phaseFilter,
    counts,
    kpis: {
      total_equity: totalEquity,
      total_initial_balance: totalInitial,
      net_pnl: netPnl,
      return_pct: returnPct,
      win_rate: winRate,
      total_trades: filteredTrades.length,
      win_count: wins.length,
      loss_count: losses.length,
      profit_factor: profitFactor,
      avg_rr: avgRR,
      daily_dd_limit: totalDdLimit,
      daily_dd_used: totalDdUsed,
      daily_dd_remaining: totalDdRemaining,
      daily_dd_used_pct: totalDdUsedPct,
      dd_status:
        totalDdUsedPct < 50 ? 'Aman' : totalDdUsedPct < 80 ? 'Waspada' : 'Bahaya',
      best_day: bestDay,
      worst_day: worstDay,
      rule_compliance_pct: ruleCompliancePct,
      best_pair: { pair: bestPairEntry[0], pnl: bestPairEntry[1] },
      best_session: { session: bestSessionEntry[0], pnl: bestSessionEntry[1] },
    },
    accounts: filteredAccounts,
    equity_curve: equityCurve,
    recent_trades: filteredTrades.slice(0, 8),
  };
}

function buildCalendar(accounts, trades, year, month, accountSlugOrId = 'all') {
  const accountMap = new Map(accounts.map((a) => [a.id, a]));
  let filteredTrades = trades;
  if (accountSlugOrId && accountSlugOrId !== 'all') {
    const targetAcc = accounts.find(
      (a) => a.id === accountSlugOrId || a.slug === accountSlugOrId
    );
    filteredTrades = targetAcc
      ? trades.filter((t) => t.account_id === targetAcc.id)
      : [];
  }

  const prefix = `${year}-${String(month).padStart(2, '0')}`;
  const monthTrades = filteredTrades.filter((t) =>
    toWibDateKey(t.entry_time).startsWith(prefix)
  );

  const dayMap = new Map();
  for (const t of monthTrades) {
    const dk = toWibDateKey(t.entry_time);
    if (!dayMap.has(dk)) {
      dayMap.set(dk, { date: dk, pnl: 0, trades_count: 0, wins: 0, losses: 0, trades: [] });
    }
    const entry = dayMap.get(dk);
    entry.pnl = round2(entry.pnl + Number(t.net_pnl || 0));
    entry.trades_count += 1;
    if (Number(t.net_pnl) > 0) entry.wins += 1;
    if (Number(t.net_pnl) < 0) entry.losses += 1;
    entry.trades.push({
      id: t.id,
      trade_code: t.trade_code,
      pair: t.pair,
      direction: t.direction,
      net_pnl: Number(t.net_pnl),
      rr_ratio: Number(t.rr_ratio),
      account_name: accountMap.get(t.account_id)?.name || 'Unknown',
      entry_time: t.entry_time,
    });
  }

  const firstOfMonth = new Date(Date.UTC(year, month - 1, 1));
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  // Convert JS day (0=Sun..6=Sat) to Monday-first index (0=Mon..6=Sun)
  const startOffset = (firstOfMonth.getUTCDay() + 6) % 7;

  const cells = [];
  for (let i = 0; i < startOffset; i++) {
    cells.push({ date: null, day: null, in_month: false, pnl: 0, trades_count: 0, wins: 0, losses: 0, trades: [] });
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const dateKey = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const found = dayMap.get(dateKey);
    cells.push({
      date: dateKey,
      day,
      in_month: true,
      pnl: found ? found.pnl : 0,
      trades_count: found ? found.trades_count : 0,
      wins: found ? found.wins : 0,
      losses: found ? found.losses : 0,
      trades: found ? found.trades : [],
    });
  }
  while (cells.length % 7 !== 0) {
    cells.push({ date: null, day: null, in_month: false, pnl: 0, trades_count: 0, wins: 0, losses: 0, trades: [] });
  }

  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) {
    const days = cells.slice(i, i + 7);
    const weekPnl = round2(days.reduce((s, d) => s + d.pnl, 0));
    const weekTrades = days.reduce((s, d) => s + d.trades_count, 0);
    const activeDays = days.filter((d) => d.trades_count > 0).length;
    weeks.push({
      week_number: i / 7 + 1,
      days,
      summary: {
        pnl: weekPnl,
        trades_count: weekTrades,
        active_days: activeDays,
      },
    });
  }

  const activeEntries = Array.from(dayMap.values());
  const netPnl = round2(activeEntries.reduce((s, d) => s + d.pnl, 0));
  const profitDays = activeEntries.filter((d) => d.pnl > 0).length;
  const lossDays = activeEntries.filter((d) => d.pnl < 0).length;
  const winDayRate =
    activeEntries.length > 0 ? round2((profitDays / activeEntries.length) * 100) : 0;
  const avgDailyPnl =
    activeEntries.length > 0 ? round2(netPnl / activeEntries.length) : 0;
  const bestDay = activeEntries.length
    ? activeEntries.reduce((a, b) => (b.pnl > a.pnl ? b : a))
    : { date: null, pnl: 0 };
  const worstDay = activeEntries.length
    ? activeEntries.reduce((a, b) => (b.pnl < a.pnl ? b : a))
    : { date: null, pnl: 0 };

  const initialBase = accounts
    .filter((a) =>
      accountSlugOrId === 'all'
        ? true
        : a.id === accountSlugOrId || a.slug === accountSlugOrId
    )
    .reduce((s, a) => s + Number(a.initial_balance), 0);

  return {
    year,
    month,
    account_filter: accountSlugOrId,
    summary: {
      net_pnl: netPnl,
      return_pct: initialBase > 0 ? round2((netPnl / initialBase) * 100) : 0,
      total_trades: monthTrades.length,
      active_days: activeEntries.length,
      profit_days: profitDays,
      loss_days: lossDays,
      win_day_rate: winDayRate,
      avg_daily_pnl: avgDailyPnl,
      best_day: { date: bestDay.date, pnl: bestDay.pnl },
      worst_day: { date: worstDay.date, pnl: worstDay.pnl },
    },
    weeks,
  };
}

function buildAnalytics(accounts, trades, accountSlugOrId = 'all') {
  let filtered = trades;
  if (accountSlugOrId && accountSlugOrId !== 'all') {
    const targetAcc = accounts.find(
      (a) => a.id === accountSlugOrId || a.slug === accountSlugOrId
    );
    filtered = targetAcc ? trades.filter((t) => t.account_id === targetAcc.id) : [];
  }

  function groupStats(extractor) {
    const map = new Map();
    for (const t of filtered) {
      const keys = extractor(t);
      for (const key of keys) {
        if (!map.has(key)) {
          map.set(key, { name: key, count: 0, wins: 0, losses: 0, pnl: 0, gross_profit: 0, gross_loss: 0 });
        }
        const g = map.get(key);
        g.count += 1;
        const p = Number(t.net_pnl || 0);
        g.pnl = round2(g.pnl + p);
        if (p > 0) {
          g.wins += 1;
          g.gross_profit += p;
        } else if (p < 0) {
          g.losses += 1;
          g.gross_loss += Math.abs(p);
        }
      }
    }
    return Array.from(map.values())
      .map((g) => ({
        name: g.name,
        trades_count: g.count,
        wins: g.wins,
        losses: g.losses,
        win_rate: g.count > 0 ? round2((g.wins / g.count) * 100) : 0,
        pnl: g.pnl,
        avg_pnl: g.count > 0 ? round2(g.pnl / g.count) : 0,
        profit_factor:
          g.gross_loss > 0
            ? round2(g.gross_profit / g.gross_loss)
            : g.gross_profit > 0
            ? 9.99
            : 0,
      }))
      .sort((a, b) => b.pnl - a.pnl);
  }

  const bySetup = groupStats((t) =>
    Array.isArray(t.setup_tags) && t.setup_tags.length ? t.setup_tags : ['Tanpa Setup']
  );
  const byPair = groupStats((t) => [t.pair]);
  const bySession = groupStats((t) => [t.session]);
  const byEmotion = groupStats((t) => [t.emotion]);
  const byGrade = groupStats((t) => [t.discipline_grade]).sort((a, b) =>
    ['A+', 'A', 'B', 'C', 'D'].indexOf(a.name) - ['A+', 'A', 'B', 'C', 'D'].indexOf(b.name)
  );

  // Rule adherence breakdown
  const ruleKeys = [
    { key: 'rule_risk_under_1pct', label: 'Risiko per trade ≤ 1.0%' },
    { key: 'rule_no_news', label: 'Bebas jendela news high-impact' },
    { key: 'rule_daily_dd_safe', label: 'Batas daily drawdown aman' },
    { key: 'rule_followed_plan', label: 'Eksekusi sesuai trading plan' },
    { key: 'rule_no_revenge', label: 'Tidak melakukan revenge trade' },
  ];
  const ruleStats = ruleKeys.map((rk) => {
    const passed = filtered.filter((t) => Boolean(t[rk.key])).length;
    return {
      key: rk.key,
      label: rk.label,
      passed,
      total: filtered.length,
      rate: filtered.length > 0 ? round2((passed / filtered.length) * 100) : 100,
    };
  });

  const avgCompliance =
    ruleStats.length > 0
      ? round2(ruleStats.reduce((s, r) => s + r.rate, 0) / ruleStats.length)
      : 100;

  return {
    total_trades: filtered.length,
    net_pnl: round2(filtered.reduce((s, t) => s + Number(t.net_pnl || 0), 0)),
    avg_compliance_pct: avgCompliance,
    by_setup: bySetup,
    by_pair: byPair,
    by_session: bySession,
    by_emotion: byEmotion,
    by_grade: byGrade,
    rule_stats: ruleStats,
  };
}

module.exports = {
  enrichAccount,
  buildDashboardSummary,
  buildCalendar,
  buildAnalytics,
  toWibDateKey,
  getReferenceTimestamp,
};
