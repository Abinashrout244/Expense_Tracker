import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { motion, AnimatePresence } from "motion/react";
import {
  Scale,
  Plus,
  Trash2,
  X,
  AlertCircle,
  ChevronDown,
  HelpCircle,
  TrendingDown,
  Percent,
} from "lucide-react";
import { RootState } from "../app/store";
import formatCurrency from "../utils/formatCurrency";
import { setBudget, deleteBudget } from "../features/financeSlice";

export default function BudgetPage() {
  const dispatch = useDispatch();
  const { budgets, transactions, settings } = useSelector(
    (state: RootState) => state.finance,
  );

  // Modal State
  const [isOpen, setIsOpen] = useState(false);
  const [category, setCategory] = useState("Food");
  const [limit, setLimit] = useState<number>(0);

  const categories = [
    "Food",
    "Shopping",
    "Travel",
    "Health",
    "Utilities",
    "Entertainment",
    "Education",
    "Other",
  ];

  const handleSetBudget = (e: React.FormEvent) => {
    e.preventDefault();
    if (!category || limit <= 0) return;
    dispatch(setBudget({ category, limit: Number(limit) }));
    setLimit(0);
    setIsOpen(false);
  };

  // Spent calculation for current month
  const currentMonthStr = new Date().toISOString().slice(0, 7); // "2026-07"
  const categorySpentMap: { [key: string]: number } = {};

  transactions
    .filter((t) => t.type === "expense" && t.date.startsWith(currentMonthStr))
    .forEach((t) => {
      const cat = t.category.toLowerCase();
      categorySpentMap[cat] = (categorySpentMap[cat] || 0) + t.amount;
    });

  const totalBudgetLimit = budgets.reduce((sum, b) => sum + b.limit, 0);
  const totalSpentInBudgets = budgets.reduce(
    (sum, b) => sum + (categorySpentMap[b.category.toLowerCase()] || 0),
    0,
  );
  const budgetCushion = totalBudgetLimit - totalSpentInBudgets;

  return (
    <div className="space-y-8 font-sans select-none">
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div>
          <h2 className="font-display font-extrabold text-2xl tracking-tight text-slate-800 dark:text-zinc-100">
            Category Budget Limits
          </h2>
          <p className="text-sm text-slate-500 dark:text-zinc-400">
            Establish ceiling markers for your expenditures and avoid capital
            drains
          </p>
        </div>

        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center space-x-2 px-4 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl text-xs transition duration-150 shadow-md shadow-brand-500/15"
        >
          <Plus className="w-4 h-4" />
          <span>Configure Budget Category</span>
        </button>
      </div>

      {/* OVERALL STATISTICS BLOCK */}
      <div className="glass-card p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <span className="text-xs font-semibold text-slate-400 block uppercase tracking-wider">
            Total Allocated Budgets
          </span>
          <span className="font-mono font-bold text-2xl text-slate-800 dark:text-zinc-200 mt-2 block">
            {formatCurrency(totalBudgetLimit, settings.currency)}
          </span>
        </div>
        <div>
          <span className="text-xs font-semibold text-slate-400 block uppercase tracking-wider">
            Total spent this Month
          </span>
          <span className="font-mono font-bold text-2xl text-slate-800 dark:text-zinc-200 mt-2 block">
            {formatCurrency(totalSpentInBudgets, settings.currency)}
          </span>
        </div>
        <div>
          <span className="text-xs font-semibold text-slate-400 block uppercase tracking-wider">
            Overall Cushion
          </span>
          <span
            className={`font-mono font-bold text-2xl mt-2 block ${budgetCushion >= 0 ? "text-emerald-500" : "text-rose-500"}`}
          >
            {budgetCushion >= 0 ? "+" : ""}
            {settings.currency}
            {budgetCushion.toLocaleString()}
          </span>
        </div>
      </div>

      {/* ACTIVE BUDGET LIMITS LIST */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {budgets.length === 0 ? (
          <div className="col-span-full text-center py-12 text-slate-400 dark:text-zinc-500 text-sm">
            No budget restrictions configured yet. Create a budget envelope for
            Food, Travel, or Shopping!
          </div>
        ) : (
          budgets.map((bud) => {
            const spent = categorySpentMap[bud.category.toLowerCase()] || 0;
            const remaining = bud.limit - spent;
            const percentage = bud.limit > 0 ? (spent / bud.limit) * 100 : 0;

            // Warning Colors: Green < 75%, Orange 75%-100%, Red > 100%
            let progressColor = "bg-emerald-500";
            let textColor = "text-emerald-500";
            let bgColor = "bg-emerald-50 dark:bg-emerald-950/10";

            if (percentage >= 100) {
              progressColor = "bg-rose-500";
              textColor = "text-rose-500";
              bgColor = "bg-rose-50 dark:bg-rose-950/10";
            } else if (percentage >= 75) {
              progressColor = "bg-amber-500";
              textColor = "text-amber-500";
              bgColor = "bg-amber-50 dark:bg-amber-950/10";
            }

            return (
              <motion.div
                key={bud.id}
                layout
                className="glass-card p-6 border border-slate-150 flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-display font-extrabold text-lg text-slate-800 dark:text-zinc-100">
                        {bud.category}
                      </h3>
                      <span className="text-[10px] text-slate-400 uppercase tracking-wide block mt-1">
                        Monthly Envelope
                      </span>
                    </div>

                    <div className="text-right">
                      <span
                        className={`text-xs font-bold px-2.5 py-1 rounded-md inline-flex items-center space-x-1 ${bgColor} ${textColor}`}
                      >
                        {percentage >= 100 ? (
                          <>
                            <AlertCircle className="w-3.5 h-3.5 mr-1" />
                            <span>Over limit</span>
                          </>
                        ) : (
                          <span>{percentage.toFixed(0)}% Spent</span>
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Meter section */}
                  <div className="mt-6">
                    <div className="flex justify-between items-end text-xs mb-2">
                      <span className="text-slate-400">
                        Monthly spent baseline
                      </span>
                      <span className="font-mono font-bold text-slate-700 dark:text-zinc-300">
                        {settings.currency}
                        {spent.toLocaleString()} / {settings.currency}
                        {bud.limit.toLocaleString()}
                      </span>
                    </div>

                    <div className="w-full h-3 bg-slate-100 dark:bg-zinc-850 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${progressColor}`}
                        style={{ width: `${Math.min(percentage, 100)}%` }}
                      />
                    </div>
                  </div>

                  {/* Details block */}
                  <div className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-50 dark:border-zinc-850 pt-4 text-xs font-semibold text-slate-500">
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase tracking-wider mb-0.5">
                        Remaining Cushion
                      </span>
                      <span
                        className={`font-mono text-sm ${remaining >= 0 ? "text-slate-700 dark:text-zinc-300" : "text-rose-500"}`}
                      >
                        {remaining >= 0 ? "" : "-"}
                        {settings.currency}
                        {Math.abs(remaining).toLocaleString()}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-slate-400 block text-[10px] uppercase tracking-wider mb-0.5">
                        Category Spent
                      </span>
                      <span className="font-mono text-sm text-slate-750 dark:text-zinc-200">
                        {settings.currency}
                        {spent.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-50 dark:border-zinc-850 flex justify-end">
                  <button
                    onClick={() => dispatch(deleteBudget(bud.id))}
                    className="text-xs text-rose-500 hover:text-rose-600 font-semibold inline-flex items-center space-x-1 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5 mr-1" />
                    <span>Disband Budget</span>
                  </button>
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      {/* CREATE BUDGET MODAL */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 pt-36 md:pt-0">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-slate-100 dark:border-zinc-800 shadow-xl"
            >
              <div className="w-full max-w-lg bg-white dark:bg-zinc-900 rounded-2xl p-5 sm:p-6 border border-slate-100 dark:border-zinc-800 shadow-xl">
                {/* Modal Header */}
                <div className="flex justify-between items-center mb-5 border-b border-slate-100 dark:border-zinc-800/80 pb-3 gap-4">
                  <h3 className="font-display font-extrabold text-base sm:text-lg text-slate-800 dark:text-zinc-100 flex items-center gap-2 tracking-tight min-w-0">
                    <Scale className="w-5 h-5 text-brand-500 flex-shrink-0" />
                    <span className="truncate">Configure Category Budget</span>
                  </h3>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800/60 transition flex-shrink-0"
                    aria-label="Close configuration modal"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <form onSubmit={handleSetBudget} className="space-y-4">
                  <div className="relative">
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full text-xs font-bold text-slate-700 dark:text-zinc-200 bg-slate-50 dark:bg-zinc-950/60 border border-slate-200 dark:border-zinc-800 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition cursor-pointer appearance-none"
                    >
                      <option
                        value=""
                        disabled
                        className="text-slate-400 dark:text-zinc-500 bg-white dark:bg-zinc-900"
                      >
                        -- Choose a Category --
                      </option>

                      {categories.map((cat) => (
                        <option
                          key={cat}
                          value={cat}
                          className="text-slate-900 dark:text-zinc-100 bg-white dark:bg-zinc-900 font-semibold py-2"
                        >
                          {cat}
                        </option>
                      ))}
                    </select>

                    {/* Premium Custom Dropdown Arrow Component */}
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-400 dark:text-zinc-500">
                      <ChevronDown className="w-4 h-4" />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-400 block mb-1">
                      Monthly Ceiling limit ({settings.currency})
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={limit || ""}
                      onChange={(e) => setLimit(Number(e.target.value))}
                      placeholder="e.g., 500"
                      className="input-field font-mono font-bold"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-brand-500 hover:bg-brand-600 text-white rounded-xl font-bold flex items-center justify-center space-x-2"
                  >
                    <span>Authorize Budget Marker</span>
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
