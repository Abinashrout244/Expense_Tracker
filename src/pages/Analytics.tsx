import React, { useState } from "react";
import { useSelector } from "react-redux";
import {
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import {
  PieChart as PieIcon,
  TrendingUp,
  TrendingDown,
  Calendar,
  Layers,
  Percent,
} from "lucide-react";
import { RootState } from "../app/store";
import formatCurrency from "../utils/formatCurrency";

export default function Analytics() {
  const { transactions, accounts, investments, settings } = useSelector(
    (state: RootState) => state.finance,
  );
  const [timeframe, setTimeframe] = useState<
    "Daily" | "Weekly" | "Monthly" | "Yearly"
  >("Monthly");

  // Colors Palette
  const COLORS = [
    "#10b981",
    "#3b82f6",
    "#f59e0b",
    "#ec4899",
    "#8b5cf6",
    "#06b6d4",
    "#f97316",
    "#a1a1aa",
  ];

  // Calculations
  const currentMonthStr = new Date().toISOString().slice(0, 7); // "2026-07"

  // Category Expense Aggregation
  const categorySpentMap: { [key: string]: number } = {};
  transactions
    .filter((t) => t.type === "expense")
    .forEach((t) => {
      categorySpentMap[t.category] =
        (categorySpentMap[t.category] || 0) + t.amount;
    });

  const expenseCategoryData = Object.keys(categorySpentMap).map((cat) => ({
    name: cat,
    value: categorySpentMap[cat],
  }));

  // Money Distribution calculations (Bank, Cash, Investments)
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

  const totalInvestments = investments.reduce(
    (sum, i) => sum + i.currentValue,
    0,
  );

  const distributionData = [
    { name: "Bank Pots", value: bankBalance },
    { name: "Physical Cash", value: cashBalance },
    { name: "Invested Assets", value: totalInvestments },
  ];

  // Monthly Income vs Expenses Chart data
  // Group transactions by month
  const monthGroups: {
    [key: string]: { month: string; income: number; expense: number };
  } = {};
  transactions.forEach((t) => {
    const m = t.date.slice(0, 7); // "2026-07"
    if (!monthGroups[m]) {
      monthGroups[m] = { month: m, income: 0, expense: 0 };
    }
    if (t.type === "income") {
      monthGroups[m].income += t.amount;
    } else if (t.type === "expense") {
      monthGroups[m].expense += t.amount;
    }
  });

  const compareData = Object.keys(monthGroups)
    .sort()
    .map((m) => {
      // Format label to "Jan", "Feb"
      const dateObj = new Date(m + "-01");
      const monthLabel = dateObj.toLocaleString("default", { month: "short" });
      return {
        name: monthLabel,
        Income: monthGroups[m].income,
        Expense: monthGroups[m].expense,
      };
    });

  // Fallback if compare data is empty
  const finalCompareData =
    compareData.length > 0
      ? compareData
      : [
          { name: "May", Income: 4500, Expense: 2800 },
          { name: "Jun", Income: 5000, Expense: 3100 },
          { name: "Jul", Income: 5150, Expense: 2950 },
        ];

  // Top Spending category calculations
  const topSpendingData = Object.keys(categorySpentMap)
    .map((cat) => ({ category: cat, Spent: categorySpentMap[cat] }))
    .sort((a, b) => b.Spent - a.Spent)
    .slice(0, 5);

  return (
    <div className="space-y-8 font-sans select-none">
      {/* HEADER SECTION WITH TIMEFRAME SELECTOR */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div>
          <h2 className="font-display font-extrabold text-2xl tracking-tight text-slate-800 dark:text-zinc-100">
            Analytics & Capital Charts
          </h2>
          <p className="text-sm text-slate-500 dark:text-zinc-400">
            Real-time interactive data sheets and categoric net-worth
            distributions
          </p>
        </div>

        {/* Timeframe Toggles */}
        <div className="flex bg-slate-100 dark:bg-zinc-800 p-1  rounded-xl shrink-0">
          {(["Daily", "Weekly", "Monthly", "Yearly"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTimeframe(t)}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition duration-150 ${
                timeframe === t
                  ? "bg-white dark:bg-zinc-900 text-brand-500 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* MID CHARTS ROW: INCOME VS EXPENSE BAR & CASH FLOW */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Income vs Expense Bar Chart */}
        <div className="glass-card p-6 h-[350px] flex flex-col">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="font-display font-bold text-sm text-slate-800 dark:text-zinc-100">
                Revenue vs Expenditures
              </h3>
              <p className="text-[10px] text-slate-400 uppercase tracking-wide font-semibold">
                Ledger balance ratios
              </p>
            </div>
            <span className="text-xs text-brand-500 font-bold">
              Monthly grouping
            </span>
          </div>

          <div className="flex-1 h-full w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={finalCompareData}>
                <XAxis
                  dataKey="name"
                  stroke="#888888"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  formatter={(value: any) => [
                    formatCurrency(value, settings.currency),
                  ]}
                />
                <Legend />
                <Bar dataKey="Income" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Expense" fill="#f43f5e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Portfolio / Money Distribution Pie Chart */}
        <div className="glass-card p-6 h-[350px] flex flex-col">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="font-display font-bold text-sm text-slate-800 dark:text-zinc-100">
                Capital Distributions
              </h3>
              <p className="text-[10px] text-slate-400 uppercase tracking-wide font-semibold">
                Pockets asset split
              </p>
            </div>
          </div>

          <div className="flex-1 flex items-center justify-center">
            <div className="w-1/2 h-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip
                    formatter={(value: any) => [
                      formatCurrency(value, settings.currency),
                    ]}
                  />
                  <Pie
                    data={distributionData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {distributionData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Custom Legend */}
            <div className="w-1/2 pl-4 space-y-3 text-xs">
              {distributionData.map((item, idx) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center space-x-2">
                    <span
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                    />
                    <span className="font-semibold text-slate-600 dark:text-zinc-300">
                      {item.name}
                    </span>
                  </div>
                  <span className="font-mono font-bold text-slate-700 dark:text-zinc-200">
                    {settings.currency}
                    {item.value.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM ROW: CATEGORIC EXPENDITURE PIE & TOP SPENDING HORIZONTAL BARS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Expenditure category pie */}
        <div className="glass-card p-6 h-[350px] flex flex-col">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="font-display font-bold text-sm text-slate-800 dark:text-zinc-100">
                Expenditure splits
              </h3>
              <p className="text-[10px] text-slate-400 uppercase tracking-wide font-semibold">
                Categoric Outbox
              </p>
            </div>
          </div>

          <div className="flex-1 flex items-center justify-center">
            {expenseCategoryData.length === 0 ? (
              <div className="text-center text-slate-400 text-xs">
                No logged expenses.
              </div>
            ) : (
              <>
                <div className="w-1/2 h-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Tooltip
                        formatter={(value: any) => [
                          formatCurrency(value, settings.currency),
                        ]}
                      />
                      <Pie
                        data={expenseCategoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={0}
                        outerRadius={75}
                        dataKey="value"
                      >
                        {expenseCategoryData.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="w-1/2 pl-4 space-y-2 text-xs overflow-y-auto max-h-[250px] scrollbar-hide">
                  {expenseCategoryData.map((item, idx) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between py-0.5 border-b last:border-0 border-slate-50 dark:border-zinc-800/40"
                    >
                      <div className="flex items-center space-x-2">
                        <span
                          className="w-2.5 h-2.5 rounded"
                          style={{
                            backgroundColor: COLORS[idx % COLORS.length],
                          }}
                        />
                        <span className="font-semibold text-slate-600 dark:text-zinc-300">
                          {item.name}
                        </span>
                      </div>
                      <span className="font-mono font-bold text-slate-700 dark:text-zinc-200">
                        {formatCurrency(item.value, settings.currency)}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Top Spend categories Horizontal bars */}
        <div className="glass-card p-6 h-[350px] flex flex-col">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="font-display font-bold text-sm text-slate-800 dark:text-zinc-100">
                Top Spending category markers
              </h3>
              <p className="text-[10px] text-slate-400 uppercase tracking-wide font-semibold">
                Heaviest expenditure envelopes
              </p>
            </div>
          </div>

          <div className="flex-1 flex flex-col justify-center space-y-4">
            {topSpendingData.length === 0 ? (
              <div className="text-center text-slate-400 text-xs py-8">
                No expenditures logged.
              </div>
            ) : (
              topSpendingData.map((item, idx) => {
                const maxVal = topSpendingData[0].Spent;
                const ratioPct = maxVal > 0 ? (item.Spent / maxVal) * 100 : 0;
                return (
                  <div key={item.category} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-zinc-300">
                      <span>{item.category}</span>
                      <span className="font-mono">
                        {formatCurrency(item.Spent, settings.currency)}
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${ratioPct}%`,
                          backgroundColor: COLORS[idx % COLORS.length],
                        }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
