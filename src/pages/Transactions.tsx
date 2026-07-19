import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { motion, AnimatePresence } from "motion/react";
import {
  ListFilter,
  Search,
  TrendingUp,
  TrendingDown,
  ArrowRightLeft,
  X,
  Trash2,
  Undo,
  Calendar,
  Wallet,
  ChevronDown,
} from "lucide-react";
import { RootState } from "../app/store";
import {
  deleteIncome,
  deleteExpense,
  undoDeleteTransaction,
} from "../features/financeSlice";

export default function Transactions() {
  const dispatch = useDispatch();
  const { transactions, accounts, settings } = useSelector(
    (state: RootState) => state.finance,
  );

  // States
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<
    "all" | "income" | "expense" | "transfer"
  >("all");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [sortBy, setSortBy] = useState<
    "date-desc" | "date-asc" | "amount-desc" | "amount-asc"
  >("date-desc");

  // Pagination
  const [visibleCount, setVisibleCount] = useState(15);

  const categories = [
    "All",
    "Salary",
    "Investments",
    "Freelance",
    "Dividends",
    "Gifts",
    "Food",
    "Shopping",
    "Travel",
    "Health",
    "Utilities",
    "Entertainment",
    "Education",
    "Other",
  ];

  // --- DERIVED FILTER ANALYSIS TRACKER (Clear button logic) ---
  const hasActiveFilters =
    searchQuery !== "" ||
    typeFilter !== "all" ||
    categoryFilter !== "All" ||
    sortBy !== "date-desc";

  const handleClearAllFilters = () => {
    setSearchQuery("");
    setTypeFilter("all");
    setCategoryFilter("All");
    setSortBy("date-desc");
  };

  const handleDelete = (t: any) => {
    if (
      window.confirm(
        "Are you sure you want to revert this ledger entry? Associated accounts will have their balances adjusted.",
      )
    ) {
      if (t.type === "income") {
        dispatch(deleteIncome(t.id));
      } else if (t.type === "expense") {
        dispatch(deleteExpense(t.id));
      } else {
        alert(
          "Internal transfers or automated goal contributions cannot be deleted; utilize manual transfer to re-adjust.",
        );
      }
    }
  };

  // Filter & Sort Pipeline
  const filteredTransactions = transactions
    .filter((t) => {
      const matchesSearch =
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.notes.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = typeFilter === "all" || t.type === typeFilter;
      const matchesCat =
        categoryFilter === "All" || t.category === categoryFilter;
      return matchesSearch && matchesType && matchesCat;
    })
    .sort((a, b) => {
      if (sortBy === "date-desc")
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      if (sortBy === "date-asc")
        return new Date(a.date).getTime() - new Date(b.date).getTime();
      if (sortBy === "amount-desc") return b.amount - a.amount;
      if (sortBy === "amount-asc") return a.amount - b.amount;
      return 0;
    });

  const paginatedTransactions = filteredTransactions.slice(0, visibleCount);

  return (
    /* Injection of Global Custom CSS style rules to forcefully zero out scrollbars everywhere cleanly */
    <div className="space-y-6 font-sans select-none w-full max-w-7xl mx-auto px-1 sm:h-[calc(100vh-6rem)] sm:flex sm:flex-col sm:overflow-hidden [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
      <style>{`
        ::-webkit-scrollbar { display: none !important; width: 0 !important; height: 0 !important; }
        * { -ms-overflow-style: none !important; scrollbar-width: none !important; }
      `}</style>

      {/* FIXED CONTENT BLOCK 1: HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 dark:border-zinc-800/60 pb-4 flex-shrink-0">
        <div className="space-y-1">
          <h2 className="font-display font-extrabold text-xl sm:text-2xl tracking-tight text-slate-800 dark:text-zinc-100">
            Unified Audit Ledger
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400 max-w-2xl">
            A chronological sequence of capital allocations, transfer
            settlements, and revenues
          </p>
        </div>

        <button
          onClick={() => {
            dispatch(undoDeleteTransaction());
          }}
          disabled={transactions.length === 0}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-zinc-800 dark:text-zinc-200 font-bold rounded-xl text-xs transition duration-150 disabled:opacity-40 disabled:cursor-not-allowed w-full sm:w-auto self-start sm:self-auto shadow-sm flex-shrink-0"
        >
          <Undo className="w-3.5 h-3.5" />
          <span>Undo Last Entry</span>
        </button>
      </div>

      {/* FIXED CONTENT BLOCK 2: FILTER CONTROL BAR */}
      <div className="bg-white dark:bg-zinc-900/90 border border-slate-100 dark:border-zinc-800/80 rounded-2xl shadow-sm p-4 sm:p-5 flex flex-col lg:flex-row gap-4 items-stretch lg:items-center overflow-hidden flex-shrink-0">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 flex-1">
          {/* Search */}
          <div className="relative w-full">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="w-4 h-4 text-slate-400 dark:text-zinc-500" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search descriptions..."
              className="w-full pl-9 pr-3 py-2.5 text-xs font-semibold text-slate-700 dark:text-zinc-200 bg-slate-50 dark:bg-zinc-950/40 border border-slate-200/80 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition shadow-inner"
            />
          </div>

          {/* Type Filter */}
          <div className="w-full">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as any)}
              className="w-full px-3 py-2.5 text-xs font-bold text-slate-600 dark:text-zinc-300 bg-slate-50 dark:bg-zinc-950/60 border border-slate-200/80 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition cursor-pointer"
            >
              <option value="all">All Operations</option>
              <option value="income">Deposits (Incomes)</option>
              <option value="expense">Settlements (Expenses)</option>
              <option value="transfer">Internal Transfers</option>
            </select>
          </div>

          {/* Category Filter */}
          <div className="w-full">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-2.5 text-xs font-bold text-slate-600 dark:text-zinc-300 bg-slate-50 dark:bg-zinc-950/60 border border-slate-200/80 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition cursor-pointer"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c === "All" ? "All Categories" : c}
                </option>
              ))}
            </select>
          </div>

          {/* Sort */}
          <div className="w-full">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full px-3 py-2.5 text-xs font-bold text-slate-600 dark:text-zinc-300 bg-slate-50 dark:bg-zinc-950/60 border border-slate-200/80 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition cursor-pointer"
            >
              <option value="date-desc">Newest First</option>
              <option value="date-asc">Oldest First</option>
              <option value="amount-desc">Highest Volume</option>
              <option value="amount-asc">Lowest Volume</option>
            </select>
          </div>
        </div>

        {/* Dynamic Reset Engine */}
        <AnimatePresence>
          {hasActiveFilters && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, width: 0 }}
              animate={{ opacity: 1, scale: 1, width: "auto" }}
              exit={{ opacity: 0, scale: 0.95, width: 0 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="lg:border-l lg:border-slate-100 lg:dark:border-zinc-800/80 lg:pl-4 flex-shrink-0 origin-right"
            >
              <button
                type="button"
                onClick={handleClearAllFilters}
                className="w-full lg:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-bold text-slate-500 hover:text-rose-500 dark:text-zinc-400 dark:hover:text-rose-400 bg-slate-100/60 hover:bg-rose-50 dark:bg-zinc-800/40 dark:hover:bg-rose-950/20 border border-transparent hover:border-rose-200/40 dark:hover:border-rose-900/30 rounded-xl transition duration-150 whitespace-nowrap"
              >
                <X className="w-3.5 h-3.5" />
                <span>Clear Filters</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* REGISTER CONTAINER BLOCK */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-100 dark:border-zinc-800 shadow-sm p-4 sm:p-6 flex flex-col sm:flex-1 sm:overflow-hidden min-h-0">
        {/* FIXED LIST HEADER TITLE */}
        <h3 className="font-display font-extrabold text-sm sm:text-base text-slate-800 dark:text-zinc-100 mb-4 flex items-center gap-2 tracking-tight flex-shrink-0">
          <ListFilter className="w-4 h-4 text-brand-500 flex-shrink-0" />
          <span>
            Active Operations Register ({filteredTransactions.length})
          </span>
        </h3>

        {/* ISOLATED SCROLLING TRANSACTION ZONE */}
        {/* max-h is dropped on desktop layout so flex control completely contains it, but mobile scales dynamically without clipping */}
        <div className="overflow-y-auto sm:flex-1 pr-1 -mr-1 max-h-[420px] sm:max-h-none [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          {paginatedTransactions.length === 0 ? (
            <div className="text-center py-16 text-slate-400 dark:text-zinc-500 text-xs sm:text-sm font-semibold max-w-md mx-auto">
              No chronological transactions recorded. Try creating incomes,
              expenses, or transferring funds!
            </div>
          ) : (
            <div className="space-y-3 pb-2">
              <AnimatePresence initial={false}>
                {paginatedTransactions.map((t) => {
                  const linkedAcc = accounts.find((a) => a.id === t.accountId);

                  let typeIcon = (
                    <ArrowRightLeft className="w-3.5 h-3.5 text-blue-500" />
                  );
                  let colorClass =
                    "text-blue-500 bg-blue-500/5 dark:bg-blue-500/10 border-blue-200/30 dark:border-blue-900/20";
                  let textClass = "text-blue-600 dark:text-blue-400";
                  let typeLabel = "Transfer";
                  let prefix = "";

                  if (t.type === "income") {
                    typeIcon = (
                      <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
                    );
                    colorClass =
                      "text-emerald-500 bg-emerald-500/5 dark:bg-emerald-500/10 border-emerald-200/30 dark:border-emerald-900/20";
                    textClass = "text-emerald-600 dark:text-emerald-400";
                    typeLabel = "Deposit";
                    prefix = "+";
                  } else if (t.type === "expense") {
                    typeIcon = (
                      <TrendingDown className="w-3.5 h-3.5 text-rose-500" />
                    );
                    colorClass =
                      "text-rose-500 bg-rose-500/5 dark:bg-rose-500/10 border-rose-200/30 dark:border-rose-900/20";
                    textClass = "text-rose-600 dark:text-rose-400";
                    typeLabel = "Withdrawal";
                    prefix = "-";
                  }

                  return (
                    <motion.div
                      key={t.id}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 sm:p-4 border border-slate-100 dark:border-zinc-800/60 hover:bg-slate-50/60 dark:hover:bg-zinc-950/30 rounded-xl gap-3 sm:gap-4 transition duration-150"
                    >
                      <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
                        <div
                          className={`p-2.5 border rounded-xl shrink-0 flex items-center justify-center ${colorClass}`}
                        >
                          {typeIcon}
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="font-bold text-slate-800 dark:text-zinc-100 block text-xs sm:text-sm truncate pr-2">
                            {t.title}
                          </span>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-1 text-[10px] text-slate-400 dark:text-zinc-500 font-semibold uppercase tracking-wider">
                            <span className={textClass}>{typeLabel}</span>
                            <span>•</span>
                            <span className="truncate max-w-[100px] sm:max-w-none">
                              {t.category}
                            </span>
                            <span>•</span>
                            <span className="inline-flex items-center gap-0.5 normal-case text-slate-500 dark:text-zinc-400 font-medium">
                              <Wallet className="w-3 h-3 flex-shrink-0" />
                              <span className="truncate max-w-[100px] sm:max-w-none">
                                {linkedAcc ? linkedAcc.name : "System ledger"}
                              </span>
                            </span>
                            <span>•</span>
                            <span className="inline-flex items-center gap-0.5 font-mono text-slate-400/90 dark:text-zinc-500/90 font-normal">
                              <Calendar className="w-3 h-3 flex-shrink-0" />
                              {t.date}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-4 border-t sm:border-t-0 pt-2.5 sm:pt-0 border-slate-100 dark:border-zinc-800/40 flex-shrink-0">
                        <span
                          className={`font-mono text-sm sm:text-base font-extrabold tracking-tight ${textClass} order-1 sm:order-none`}
                        >
                          {prefix}
                          {settings.currency}
                          {t.amount.toLocaleString()}
                        </span>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* FIXED FOOTER LOAD MORE CONTROLS */}
        {filteredTransactions.length > visibleCount && (
          <div className="pt-3 border-t border-slate-100 dark:border-zinc-800/60 flex-shrink-0">
            <button
              onClick={() => setVisibleCount((v) => v + 15)}
              className="w-full py-3 border border-dashed border-slate-200 dark:border-zinc-800/80 hover:border-brand-500 text-slate-500 dark:text-zinc-400 hover:text-brand-500 dark:hover:text-brand-400 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition duration-150 bg-slate-50/30 dark:bg-transparent"
            >
              <span>Synchronize & Load More Entries</span>
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
