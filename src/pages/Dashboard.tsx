import React from "react";
import { useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "motion/react";
import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer } from "recharts";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  PiggyBank,
  Briefcase,
  ArrowRight,
  ArrowUpRight,
  ArrowDownLeft,
  ChevronRight,
  Sparkles,
  Percent,
} from "lucide-react";
import { RootState } from "../app/store";
import {
  Account,
  Transaction,
  Investment,
  Budget,
  Goal,
  Settings,
} from "../types";
import formatCurrency from "../utils/formatCurrency";

export default function Dashboard() {
  const navigate = useNavigate();
  const user = useSelector((state: RootState) => state.auth.user);
  const { accounts, transactions, investments, budgets, goals, settings } =
    useSelector(
      (state: RootState) =>
        state.finance as {
          accounts: Account[];
          transactions: Transaction[];
          investments: Investment[];
          budgets: Budget[];
          goals: Goal[];
          settings: Settings;
        },
    );

  // Time-based Greeting
  const getGreeting = () => {
    const hr = new Date().getHours();
    if (hr < 12) return "Good Morning";
    if (hr < 18) return "Good Afternoon";
    return "Good Evening";
  };

  const getGreetingIcon = () => {
    const hr = new Date().getHours();
    if (hr < 18)
      return (
        <Sparkles
          className="w-5 h-5 text-amber-500 animate-spin"
          style={{ animationDuration: "4s" }}
        />
      );
    return <Sparkles className="w-5 h-5 text-indigo-400" />;
  };

  // Calculations
  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);

  // Current Month calculations
  const currentMonthStr = new Date().toISOString().slice(0, 7); // "2026-07"
  const monthlyIncomes = transactions
    .filter((t) => t.type === "income" && t.date.startsWith(currentMonthStr))
    .reduce((sum, t) => sum + t.amount, 0);

  const monthlyExpenses = transactions
    .filter((t) => t.type === "expense" && t.date.startsWith(currentMonthStr))
    .reduce((sum, t) => sum + t.amount, 0);

  // Bank, Cash, and Investment Distributions
  const bankBalance = accounts
    .filter(
      (a) =>
        !a.name.toLowerCase().includes("cash") &&
        !a.name.toLowerCase().includes("wallet"),
    )
    .reduce((sum, a) => sum + a.balance, 0);

  const cashBalance = accounts
    .filter(
      (a) =>
        a.name.toLowerCase().includes("cash") ||
        a.name.toLowerCase().includes("wallet"),
    )
    .reduce((sum, a) => sum + a.balance, 0);

  const totalInvestmentCost = investments.reduce(
    (sum, inv) => sum + inv.amountInvested,
    0,
  );
  const totalInvestmentCurrent = investments.reduce(
    (sum, inv) => sum + inv.currentValue,
    0,
  );
  const investmentProfit = totalInvestmentCurrent - totalInvestmentCost;
  const investmentGrowthPct =
    totalInvestmentCost > 0
      ? (investmentProfit / totalInvestmentCost) * 100
      : 0;

  const savingsTotal = goals.reduce((sum, g) => sum + g.currentAmount, 0);

  // Budget calculations
  const totalBudgetLimit = budgets.reduce((sum, b) => sum + b.limit, 0);
  const categorySpentMap: { [key: string]: number } = {};
  transactions
    .filter((t) => t.type === "expense" && t.date.startsWith(currentMonthStr))
    .forEach((t) => {
      const cat = t.category.toLowerCase();
      categorySpentMap[cat] = (categorySpentMap[cat] || 0) + t.amount;
    });
  const totalSpentInBudgets = budgets.reduce((sum, b) => {
    return sum + (categorySpentMap[b.category.toLowerCase()] || 0);
  }, 0);
  const budgetLeft = totalBudgetLimit - totalSpentInBudgets;

  // Chart Data preparation: Cumulative wealth cash flow across last 6 transactions
  const chartData = [...transactions]
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(-8)
    .map((t, idx) => ({
      name: t.date.split("-")[2] || t.date,
      balance:
        totalBalance -
        transactions.slice(idx + 1).reduce((acc, curr) => {
          if (curr.type === "income") return acc - curr.amount;
          if (curr.type === "expense") return acc + curr.amount;
          return acc;
        }, 0),
    }));

  // Fallback if chart data is dry
  const finalChartData =
    chartData.length > 1
      ? chartData
      : [
          { name: "01", balance: totalBalance * 0.9 },
          { name: "05", balance: totalBalance * 0.95 },
          { name: "10", balance: totalBalance * 0.98 },
          { name: "15", balance: totalBalance },
        ];

  return (
    <div className="space-y-8 select-none font-sans">
      {/* GREETING & DATE HEADER */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            {getGreetingIcon()}
            <h2 className="font-display font-extrabold text-2xl tracking-tight text-slate-900 dark:text-zinc-100">
              {getGreeting()}, {user?.name || "Avi"}
            </h2>
          </div>
          <p className="text-sm text-slate-500">
            {new Date().toLocaleDateString(undefined, {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>

        {/* Quick actions row */}
        <div className="flex items-center space-x-3">
          <Link
            to="/expenses"
            className="flex items-center space-x-2 px-4 py-3 bg-brand-500 hover:bg-brand-600 text-white font-semibold rounded-[14px] text-sm transition duration-200 shadow-[0_8px_30px_rgba(15,23,42,0.08)]"
          >
            <ArrowDownLeft className="w-4 h-4" />
            <span>Add Expense</span>
          </Link>
          <Link
            to="/income"
            className="flex items-center space-x-2 px-4 py-3 bg-white border border-slate-200 text-brand-500 font-semibold rounded-[14px] text-sm transition duration-200 hover:bg-brand-50"
          >
            <ArrowUpRight className="w-4 h-4" />
            <span>Add Income</span>
          </Link>
        </div>
      </div>

      {/* CORE FOUR STATISTICS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Balance Card */}
        <motion.div whileHover={{ y: -4 }} className="glass-card p-6">
          <div className="flex justify-between items-start">
            <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-500">
              Total Net Worth
            </span>
            <div className="p-2.5 bg-brand-50 rounded-2xl text-brand-500">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="font-mono font-bold text-3xl tracking-tight">
              {formatCurrency(totalBalance, settings.currency, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </h3>
            <p className="text-[11px] text-slate-500 bg-brand-50 inline-block px-2 py-0.5 rounded-full mt-2">
              All accounts aggregated
            </p>
          </div>
        </motion.div>

        {/* Monthly Income Card */}
        <motion.div whileHover={{ y: -4 }} className="glass-card p-6">
          <div className="flex justify-between items-start">
            <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-500">
              Monthly Revenue
            </span>
            <div className="p-2.5 bg-brand-50 rounded-2xl text-brand-500">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="font-mono font-bold text-3xl tracking-tight">
              {formatCurrency(monthlyIncomes, settings.currency, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </h3>
            <p className="text-xs text-slate-500 mt-2">
              For {new Date().toLocaleString("default", { month: "long" })}
            </p>
          </div>
        </motion.div>

        {/* Monthly Expense Card */}
        <motion.div whileHover={{ y: -4 }} className="glass-card p-6">
          <div className="flex justify-between items-start">
            <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-500">
              Monthly Outflow
            </span>
            <div className="p-2.5 bg-rose-50 rounded-2xl text-rose-600">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="font-mono font-bold text-3xl tracking-tight">
              {formatCurrency(monthlyExpenses, settings.currency, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </h3>
            <p className="text-xs text-slate-500 mt-2">Active ledger outbox</p>
          </div>
        </motion.div>

        {/* Goal Savings Card */}
        <motion.div whileHover={{ y: -4 }} className="glass-card p-6">
          <div className="flex justify-between items-start">
            <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-500">
              Vaulted Savings
            </span>
            <div className="p-2.5 bg-brand-50 rounded-2xl text-brand-500">
              <PiggyBank className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="font-mono font-bold text-3xl tracking-tight">
              {formatCurrency(savingsTotal, settings.currency, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </h3>
            <p className="text-xs text-slate-500 mt-2">
              Locked in target pockets
            </p>
          </div>
        </motion.div>
      </div>

      {/* MID SECTION - ASSETS ALLOCATION & CASH FLOW CHART */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Cash Flow Line Chart */}
        <div className="glass-card p-8 lg:col-span-2 flex flex-col h-100">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="font-display font-bold text-base text-slate-900">
                Cumulative Wealth Curve
              </h3>
              <p className="text-xs text-slate-500">
                History tracking ledger dynamics
              </p>
            </div>
            <div className="text-right">
              <span className="text-xs font-semibold text-brand-500 block">
                Growth trajectory
              </span>
            </div>
          </div>

          <div className="flex-1 w-full h-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={finalChartData}
                margin={{ left: -10, right: 10, top: 10, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="name"
                  stroke="#a1a1aa"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "16px",
                    border: "1px solid rgba(226, 232, 240, 0.4)",
                    boxShadow: "0 10px 15px -3px rgba(0,0,0,0.05)",
                    background: "rgba(255, 255, 255, 0.9)",
                    color: "#1e293b",
                  }}
                  formatter={(value: any) => [
                    formatCurrency(value, settings.currency),
                    "Balance",
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="balance"
                  stroke="#2563EB"
                  strokeWidth={3.5}
                  fillOpacity={1}
                  fill="url(#colorBalance)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Assets Allocation & Budget Left Column */}
        <div className="space-y-5">
          {/* Funds Allocation */}
          <div className="glass-card p-6">
            <h3 className="font-display font-bold text-sm text-slate-900 mb-4">
              Pockets Allocation
            </h3>
            <div className="space-y-4">
              {/* Bank Allocation */}
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-500 mb-1.5">
                  <span>Bank Pots</span>
                  <span className="font-mono">
                    {formatCurrency(bankBalance, settings.currency)}
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-brand-500 rounded-full"
                    style={{
                      width: `${totalBalance > 0 ? (bankBalance / totalBalance) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>

              {/* Cash allocation */}
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-500 mb-1.5">
                  <span>Physical Cash</span>
                  <span className="font-mono">
                    {formatCurrency(cashBalance, settings.currency)}
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-400 rounded-full"
                    style={{
                      width: `${totalBalance > 0 ? (cashBalance / totalBalance) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>

              {/* Investment allocation */}
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-500 mb-1.5">
                  <span>Invested Assets</span>
                  <span className="font-mono">
                    {formatCurrency(totalInvestmentCurrent, settings.currency)}
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 rounded-full"
                    style={{
                      width: `${bankBalance + cashBalance + totalInvestmentCurrent > 0 ? (totalInvestmentCurrent / (bankBalance + cashBalance + totalInvestmentCurrent)) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Monthly Budget card */}
          <div className="glass-card p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="font-display font-bold text-sm text-slate-900">
                  Monthly Budgets
                </h3>
                <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold mt-0.5">
                  Budget Cushion
                </p>
              </div>
              <span
                className={`text-xs px-2 py-0.5 font-bold rounded-lg ${budgetLeft < 0 ? "bg-rose-50 text-rose-600" : "bg-emerald-50 text-emerald-600"}`}
              >
                {budgetLeft < 0 ? "Exceeded" : "Under Limit"}
              </span>
            </div>

            <div className="mt-2">
              <div className="flex justify-between items-end mb-2">
                <span className="text-xs text-slate-500">
                  Total Spent inside Budgets
                </span>
                <span className="text-sm font-semibold font-mono text-slate-900">
                  {formatCurrency(totalSpentInBudgets, settings.currency)} /{" "}
                  {formatCurrency(totalBudgetLimit, settings.currency)}
                </span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    totalSpentInBudgets > totalBudgetLimit
                      ? "bg-rose-600"
                      : totalSpentInBudgets > totalBudgetLimit * 0.8
                        ? "bg-amber-500"
                        : "bg-brand-500"
                  }`}
                  style={{
                    width: `${totalBudgetLimit > 0 ? Math.min((totalSpentInBudgets / totalBudgetLimit) * 100, 100) : 0}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* RECENT TRANSACTIONS FEED & PORTFOLIO SNAPSHOT */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full items-start">
        {/* Transactions Table Feed */}
        <div className="glass-card p-4 sm:p-6 lg:col-span-3 bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 shadow-sm rounded-2xl">
          <div className="flex flex-row justify-between items-center mb-5 gap-4">
            <div className="min-w-0">
              <h3 className="font-display font-extrabold text-sm sm:text-base text-slate-800 dark:text-zinc-100 tracking-tight">
                Recent Transactions
              </h3>
              <p className="text-[11px] sm:text-xs text-slate-400 dark:text-zinc-500 font-medium">
                Realtime tracking entries
              </p>
            </div>
            <Link
              to="/transactions"
              className="text-xs text-brand-500 hover:text-brand-600 dark:text-brand-400 dark:hover:text-brand-300 font-bold flex items-center gap-0.5 flex-shrink-0 transition duration-150"
            >
              <span>View All Ledger</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="space-y-3">
            {transactions.length === 0 ? (
              <div className="text-center py-12 text-slate-400 dark:text-zinc-500 text-xs sm:text-sm font-semibold max-w-xs mx-auto">
                No transaction entries logged yet. Add your first income or
                expense!
              </div>
            ) : (
              [...transactions]
                .sort(
                  (a, b) =>
                    new Date(b.date).getTime() - new Date(a.date).getTime(),
                )
                .slice(0, 4)
                .map((t) => {
                  // Evaluator variables for dynamic visual weight configuration
                  const isIncome = t.type === "income";
                  const isExpense = t.type === "expense";

                  let colorIconClass =
                    "bg-brand-500/10 text-brand-500 dark:text-brand-400";
                  if (isIncome)
                    colorIconClass =
                      "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/10";
                  if (isExpense)
                    colorIconClass =
                      "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/10";

                  return (
                    <div
                      key={t.id}
                      className="flex justify-between items-center p-3 rounded-xl border border-slate-100 dark:border-zinc-800/60 hover:bg-slate-50/60 dark:hover:bg-zinc-950/40 transition duration-150 gap-3 min-w-0 cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div
                          className={`p-2.5 rounded-xl flex items-center justify-center flex-shrink-0 border ${colorIconClass}`}
                        >
                          {isIncome ? (
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          ) : (
                            <ArrowDownLeft className="w-3.5 h-3.5" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h4 className="font-bold text-xs sm:text-sm text-slate-800 dark:text-zinc-100 truncate pr-1">
                            {t.title}
                          </h4>
                          <p className="text-[10px] text-slate-400 dark:text-zinc-500 font-semibold tracking-wide uppercase mt-0.5 truncate pr-1">
                            {t.category} •{" "}
                            <span className="normal-case text-slate-500 dark:text-zinc-400 font-medium">
                              {t.accountName}
                            </span>
                            {t.subAccountName ? ` (${t.subAccountName})` : ""} •{" "}
                            <span className="font-mono font-normal tracking-normal text-slate-400">
                              {t.date}
                            </span>
                          </p>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <span
                          className={`font-mono font-extrabold text-xs sm:text-sm tracking-tight ${
                            isIncome ? "text-emerald-500" : "text-rose-500"
                          }`}
                        >
                          {isIncome ? "+" : "-"}
                          {formatCurrency(t.amount, settings.currency)}
                        </span>
                      </div>
                    </div>
                  );
                })
            )}
          </div>
        </div>
        {/* Portfolio Quick View Dashboard Section */}
        {/* <div className="glass-card p-4 sm:p-6 lg:col-span-1 bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 shadow-sm rounded-2xl flex flex-col h-full">
          <div className="flex justify-between items-center mb-5 gap-4 flex-shrink-0">
            <div>
              <h3 className="font-display font-extrabold text-sm sm:text-base text-slate-800 dark:text-zinc-100 tracking-tight">
                Broker Portfolio
              </h3>
              <p className="text-[11px] sm:text-xs text-slate-400 dark:text-zinc-500 font-medium">
                Asset growth metrics
              </p>
            </div>
            <Link
              to="/investments"
              className="text-xs text-brand-500 hover:text-brand-600 dark:text-brand-400 dark:hover:text-brand-300 font-bold transition duration-150 flex-shrink-0"
            >
              Manage
            </Link>
          </div>

          <div className="flex-1 flex flex-col justify-between gap-4">
            <div className="p-3.5 bg-slate-50 dark:bg-zinc-950/30 rounded-xl border border-slate-100 dark:border-zinc-800/80 shadow-inner flex flex-col">
              <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 dark:text-zinc-500">
                Total Portfolio Value
              </span>
              <div className="flex items-baseline gap-2 mt-1.5 flex-wrap">
                <span className="font-mono font-extrabold text-xl sm:text-2xl text-slate-800 dark:text-zinc-100 tracking-tight">
                  {settings.currency}
                  {totalInvestmentCurrent.toLocaleString()}
                </span>
                <span
                  className={`text-[11px] font-extrabold flex items-center font-mono ${investmentProfit >= 0 ? "text-emerald-500" : "text-rose-500"}`}
                >
                  {investmentProfit >= 0 ? "+" : ""}
                  {investmentGrowthPct.toFixed(1)}%{" "}
                  <Percent className="w-3 h-3 ml-0.5" />
                </span>
              </div>
            </div>

            <div className="space-y-3 flex-1 overflow-hidden">
              {investments.length === 0 ? (
                <div className="text-center py-8 text-slate-400 dark:text-zinc-500 text-xs font-semibold">
                  No active assets tracked.
                </div>
              ) : (
                investments.slice(0, 3).map((inv) => {
                  const profit = inv.currentValue - inv.amountInvested;
                  const growth = (profit / inv.amountInvested) * 100;
                  return (
                    <div
                      key={inv.id}
                      className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-zinc-800/40 last:border-0 last:pb-0 gap-2 min-w-0"
                    >
                      <div className="min-w-0 flex-1">
                        <span className="font-bold text-xs sm:text-sm text-slate-700 dark:text-zinc-200 block truncate">
                          {inv.name}
                        </span>
                        <span className="text-[9px] text-slate-400 dark:text-zinc-500 uppercase tracking-wider font-semibold font-mono mt-0.5 block truncate">
                          {inv.category} • {inv.units} Units
                        </span>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <span className="font-mono text-xs sm:text-sm font-bold text-slate-800 dark:text-zinc-200 block tracking-tight">
                          {formatCurrency(inv.currentValue, settings.currency)}
                        </span>
                        <span
                          className={`text-[10px] font-extrabold font-mono tracking-tight ${profit >= 0 ? "text-emerald-500" : "text-rose-500"}`}
                        >
                          {profit >= 0 ? "+" : ""}
                          {growth.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div> */}
      </div>
    </div>
  );
}
