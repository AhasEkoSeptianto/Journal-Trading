export type AccountPhase = 'challenge' | 'funded';
export type TradeDirection = 'BUY' | 'SELL';
export type TradeOutcome = 'win' | 'loss' | 'be' | 'open';

export interface EquityPoint {
  date: string;
  daily_pnl?: number;
  cumulative_pnl: number;
  equity: number;
}

export interface PropAccount {
  id: string;
  slug: string;
  name: string;
  firm: string;
  account_number: string;
  server: string;
  leverage: string;
  phase: AccountPhase;
  stage_label: string;
  status: string;
  initial_balance: number;
  profit_target_pct: number;
  daily_dd_limit_pct: number;
  max_loss_limit_pct: number;
  profit_split_pct: number;
  min_trading_days: number;
  historical_max_loss: number;
  started_at: string;
  reset_time_label: string;
  notes: string;
  // Computed fields from Express API
  equity: number;
  net_pnl: number;
  return_pct: number;
  profit_target_amount: number;
  target_progress_pct: number;
  remaining_to_target: number;
  daily_dd_limit: number;
  daily_dd_used: number;
  daily_dd_remaining: number;
  daily_dd_used_pct: number;
  max_loss_limit: number;
  max_loss_used: number;
  max_loss_used_pct: number;
  trading_days_count: number;
  total_trades: number;
  win_count: number;
  loss_count: number;
  win_rate: number;
  profit_factor: number;
  avg_duration_minutes: number;
  payout_ready: number;
  equity_series: EquityPoint[];
}

export interface Trade {
  id: string;
  trade_code: string;
  account_id: string;
  account_name?: string;
  account_slug?: string;
  account_phase?: AccountPhase;
  account_stage_label?: string;
  account_initial_balance?: number;
  pair: string;
  direction: TradeDirection;
  session: string;
  entry_time: string;
  exit_time: string | null;
  entry_price: number;
  stop_loss: number;
  take_profit: number;
  exit_price: number | null;
  lot_size: number;
  risk_amount: number;
  commission_swap: number;
  pips: number;
  mae_pips: number;
  mfe_pips: number;
  rr_ratio: number;
  outcome: TradeOutcome;
  net_pnl: number;
  setup_tags: string[];
  emotion: string;
  rule_risk_under_1pct: boolean;
  rule_no_news: boolean;
  rule_daily_dd_safe: boolean;
  rule_followed_plan: boolean;
  rule_no_revenge: boolean;
  discipline_grade: string;
  notes: string;
  review_notes: string;
  entry_images?: string[];
}

export interface DashboardSummary {
  filter: string;
  data_source?: string;
  counts: { all: number; challenge: number; funded: number };
  kpis: {
    total_equity: number;
    total_initial_balance: number;
    net_pnl: number;
    return_pct: number;
    win_rate: number;
    total_trades: number;
    win_count: number;
    loss_count: number;
    profit_factor: number;
    avg_rr: number;
    daily_dd_limit: number;
    daily_dd_used: number;
    daily_dd_remaining: number;
    daily_dd_used_pct: number;
    dd_status: string;
    best_day: { date: string | null; pnl: number };
    worst_day: { date: string | null; pnl: number };
    rule_compliance_pct: number;
    best_pair: { pair: string; pnl: number };
    best_session: { session: string; pnl: number };
  };
  accounts: PropAccount[];
  equity_curve: EquityPoint[];
  recent_trades: Trade[];
}

export interface CalendarDayTrade {
  id: string;
  trade_code: string;
  pair: string;
  direction: TradeDirection;
  net_pnl: number;
  rr_ratio: number;
  account_name: string;
  entry_time: string;
}

export interface CalendarDay {
  date: string | null;
  day: number | null;
  in_month: boolean;
  pnl: number;
  trades_count: number;
  wins: number;
  losses: number;
  trades: CalendarDayTrade[];
}

export interface CalendarResponse {
  year: number;
  month: number;
  account_filter: string;
  data_source?: string;
  summary: {
    net_pnl: number;
    return_pct: number;
    total_trades: number;
    active_days: number;
    profit_days: number;
    loss_days: number;
    win_day_rate: number;
    avg_daily_pnl: number;
    best_day: { date: string | null; pnl: number };
    worst_day: { date: string | null; pnl: number };
  };
  weeks: {
    week_number: number;
    days: CalendarDay[];
    summary: { pnl: number; trades_count: number; active_days: number };
  }[];
}

export interface AnalyticsGroupRow {
  name: string;
  trades_count: number;
  wins: number;
  losses: number;
  win_rate: number;
  pnl: number;
  avg_pnl: number;
  profit_factor: number;
}

export interface AnalyticsResponse {
  total_trades: number;
  net_pnl: number;
  avg_compliance_pct: number;
  data_source?: string;
  by_setup: AnalyticsGroupRow[];
  by_pair: AnalyticsGroupRow[];
  by_session: AnalyticsGroupRow[];
  by_emotion: AnalyticsGroupRow[];
  by_grade: AnalyticsGroupRow[];
  rule_stats: {
    key: string;
    label: string;
    passed: number;
    total: number;
    rate: number;
  }[];
}
