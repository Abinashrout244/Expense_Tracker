import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { motion, AnimatePresence } from "motion/react";
import {
  TrendingUp,
  Plus,
  Trash2,
  Edit3,
  X,
  Calendar,
  Wallet,
  Clock,
  Briefcase,
} from "lucide-react";
import { RootState } from "../app/store";
import { addIncome, editIncome, deleteIncome } from "../features/financeSlice";
import { Income, RecurringType } from "../types";

export default function IncomePage() {
  const dispatch = useDispatch();
  const { incomes, accounts, settings } = useSelector(
    (state: RootState) => state.finance,
  );

  // States for modals
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedIncome, setSelectedIncome] = useState<Income | null>(null);

  // Form Fields
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState<number>(0);
  const [category, setCategory] = useState("Salary");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [accountId, setAccountId] = useState("");
  const [notes, setNotes] = useState("");
  const [recurring, setRecurring] = useState<RecurringType>("Monthly");

  const categories = [
    "Salary",
    "Investments",
    "Freelance",
    "Dividends",
    "Gifts",
    "Refunds",
    "Other",
  ];

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || amount <= 0 || !accountId) return;

    dispatch(
      addIncome({
        title,
        amount: Number(amount),
        category,
        date,
        accountId,
        notes,
        recurring,
      }),
    );

    // Reset Form
    setTitle("");
    setAmount(0);
    setCategory("Salary");
    setDate(new Date().toISOString().split("T")[0]);
    setAccountId("");
    setNotes("");
    setRecurring("Monthly");
    setIsAddOpen(false);
  };

  const handleEditClick = (inc: Income) => {
    setSelectedIncome(inc);
    setTitle(inc.title);
    setAmount(inc.amount);
    setCategory(inc.category);
    setDate(inc.date);
    setAccountId(inc.accountId);
    setNotes(inc.notes);
    setRecurring(inc.recurring);
    setIsEditOpen(true);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIncome || !title.trim() || amount <= 0 || !accountId) return;

    dispatch(
      editIncome({
        id: selectedIncome.id,
        title,
        amount: Number(amount),
        category,
        date,
        accountId,
        notes,
        recurring,
      }),
    );

    setIsEditOpen(false);
    setSelectedIncome(null);
  };

  const handleDelete = (id: string) => {
    if (
      window.confirm(
        "Are you sure you want to delete this income? This will deduct the balance from your account.",
      )
    ) {
      dispatch(deleteIncome(id));
    }
  };

  return (
    <div className="space-y-8 font-sans select-none">
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div>
          <h2 className="font-display font-extrabold text-2xl tracking-tight text-slate-800 dark:text-zinc-100">
            Revenue & Incomes
          </h2>
          <p className="text-sm text-slate-500 dark:text-zinc-400">
            Log, track, and analyze your salary, dividend deposits, and incoming
            capital pipelines
          </p>
        </div>

        <button
          onClick={() => {
            if (accounts.length === 0) {
              alert(
                "Please create a financial account node before logging income.",
              );
              return;
            }
            setAccountId(accounts[0].id);
            setIsAddOpen(true);
          }}
          className="flex items-center space-x-2 px-4 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl text-xs transition duration-150 shadow-md shadow-brand-500/15"
        >
          <Plus className="w-4 h-4" />
          <span>Record New Income</span>
        </button>
      </div>

      {/* INCOME TABLE & LISTING CARD */}
      <div className="glass-card p-6 overflow-hidden">
        <h3 className="font-display font-bold text-base text-slate-850 dark:text-zinc-100 mb-6 flex items-center space-x-2">
          <TrendingUp className="w-5 h-5 text-brand-500" />
          <span>Active Revenue Streams ({incomes.length})</span>
        </h3>

        {incomes.length === 0 ? (
          <div className="text-center py-12 text-slate-400 dark:text-zinc-500 text-sm">
            No active revenue logs found. Add your first paycheck, refund, or
            investment dividend!
          </div>
        ) : (
          <div className="overflow-x-auto scrollbar-hide">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-zinc-800/80 text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">
                  <th className="py-3 px-4">Title</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Deposit Node</th>
                  <th className="py-3 px-4">Frequency</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-zinc-850/50">
                {incomes.map((inc) => {
                  const linkedAccount = accounts.find(
                    (a) => a.id === inc.accountId,
                  );
                  return (
                    <tr
                      key={inc.id}
                      className="hover:bg-slate-50/50 dark:hover:bg-zinc-800/20 transition text-sm"
                    >
                      <td className="py-4 px-4">
                        <span className="font-bold text-slate-800 dark:text-zinc-200 block">
                          {inc.title}
                        </span>
                        {inc.notes && (
                          <span className="text-[10px] text-slate-400 dark:text-zinc-500 block mt-1">
                            {inc.notes}
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-4 text-slate-500 dark:text-zinc-400 font-semibold">
                        {inc.category}
                      </td>
                      <td className="py-4 px-4">
                        <span className="text-xs bg-slate-100 dark:bg-zinc-800 dark:text-zinc-300 text-slate-700 px-2.5 py-1 rounded-lg font-semibold inline-flex items-center space-x-1">
                          <Wallet className="w-3.5 h-3.5 mr-1" />
                          {linkedAccount
                            ? linkedAccount.name
                            : "Unknown Account"}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span className="text-xs text-brand-600 dark:text-brand-500 font-semibold inline-flex items-center space-x-1">
                          <Clock className="w-3.5 h-3.5 mr-1" />
                          {inc.recurring}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-slate-400 dark:text-zinc-500 font-mono text-xs">
                        {inc.date}
                      </td>
                      <td className="py-4 px-4 font-mono font-bold text-emerald-500 text-right">
                        +{settings.currency}
                        {inc.amount.toLocaleString()}
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center justify-center space-x-2">
                          <button
                            onClick={() => handleEditClick(inc)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 transition"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(inc.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-zinc-800 transition"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODALS */}
      <AnimatePresence>
        {/* ADD INCOME MODAL */}
        {isAddOpen && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center px-3 pb-5 sm:p-4  pt-40 md:pt-16 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg bg-white dark:bg-zinc-900 rounded-2xl p-5 sm:p-6 border border-slate-100 dark:border-zinc-800 shadow-xl max-h-[70vh] md:max-h-[calc(100vh-2rem)] flex flex-col overflow-hidden"
            >
              {/* Modal Header */}
              <div className="flex justify-between items-center mb-4 border-b border-slate-100 dark:border-zinc-800/80 pb-3 flex-shrink-0">
                <h3 className="font-display font-extrabold text-base sm:text-lg text-slate-800 dark:text-zinc-100 flex items-center gap-2 tracking-tight">
                  <TrendingUp className="w-5 h-5 text-brand-500 flex-shrink-0" />
                  <span>Record Inward Capital Flow</span>
                </h3>
                <button
                  onClick={() => setIsAddOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800/60 transition"
                  aria-label="Close modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable Form Body */}
              <form
                onSubmit={handleAddSubmit}
                className="space-y-4 overflow-y-auto pr-1 -mr-1 flex-1 py-1"
              >
                {/* SECTION 1: TITLE & AMOUNT */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 dark:text-zinc-400 block">
                      Income Title
                    </label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g., Paycheck, App store royalty"
                      className="w-full text-sm font-semibold text-slate-700 dark:text-zinc-200 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition shadow-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 dark:text-zinc-400 block">
                      Amount
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-mono text-xs font-bold">
                        {settings.currency}
                      </span>
                      <input
                        type="number"
                        required
                        min="1"
                        value={amount || ""}
                        onChange={(e) => setAmount(Number(e.target.value))}
                        placeholder="e.g., 2500"
                        className="w-full font-mono font-bold text-sm text-slate-800 dark:text-zinc-100 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-lg py-2.5 pl-7 pr-3 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition shadow-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* SECTION 2: CATEGORY & NODE (PREMIUM DROPDOWNS) */}
                <div className="bg-slate-50/50 dark:bg-zinc-950/40 border border-slate-100 dark:border-zinc-800/60 rounded-xl p-3.5 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500 dark:text-zinc-400 block">
                        Category
                      </label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full text-xs font-semibold text-slate-700 dark:text-zinc-200 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition shadow-sm cursor-pointer"
                      >
                        {categories.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500 dark:text-zinc-400 block">
                        Deposit Account Node
                      </label>
                      <select
                        required
                        value={accountId}
                        onChange={(e) => setAccountId(e.target.value)}
                        className="w-full text-xs font-semibold text-slate-700 dark:text-zinc-200 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition shadow-sm cursor-pointer"
                      >
                        <option value="">-- Choose Account Node --</option>
                        {accounts.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.name} ({settings.currency}
                            {a.balance.toLocaleString()})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* SECTION 3: DATE & PIPELINE */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 dark:text-zinc-400 block">
                      Payment Date
                    </label>
                    <input
                      type="date"
                      required
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full text-sm font-semibold text-slate-700 dark:text-zinc-200 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition shadow-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 dark:text-zinc-400 block">
                      Deposit Pipeline
                    </label>
                    <select
                      value={recurring}
                      onChange={(e) =>
                        setRecurring(e.target.value as RecurringType)
                      }
                      className="w-full text-xs font-semibold text-slate-700 dark:text-zinc-200 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition shadow-sm cursor-pointer"
                    >
                      <option value="One Time">One-time Settlement</option>
                      <option value="Weekly">Weekly Stream</option>
                      <option value="Monthly">Monthly Salary Pipeline</option>
                      <option value="Yearly">Yearly Dividend/Payout</option>
                    </select>
                  </div>
                </div>

                {/* SECTION 4: NOTES */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 dark:text-zinc-400 block">
                    Notes / Ledger Comment{" "}
                    <span className="text-slate-400 font-normal">
                      (Optional)
                    </span>
                  </label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g., standard bi-weekly Stripe credit"
                    className="w-full text-sm font-semibold text-slate-700 dark:text-zinc-200 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-lg p-2.5 h-20 resize-none focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition shadow-sm"
                  />
                </div>

                {/* Action Trigger */}
                <div className="pt-2 flex-shrink-0">
                  <button
                    type="submit"
                    className="w-full py-3 bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-md shadow-brand-500/10 hover:shadow-brand-500/20 transition duration-150"
                  >
                    <TrendingUp className="w-4 h-4" />
                    <span>Execute Deposit Protocol</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {/* EDIT INCOME MODAL */}
        {isEditOpen && selectedIncome && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-slate-100 dark:border-zinc-800 shadow-xl"
            >
              <div className="flex justify-between items-center mb-4 border-b border-slate-100 dark:border-zinc-800/80 pb-3">
                <h3 className="font-display font-bold text-base text-slate-850 dark:text-zinc-100 flex items-center space-x-2">
                  <Edit3 className="w-5 h-5 text-indigo-500" />
                  <span>Edit Capital Stream: {selectedIncome.title}</span>
                </h3>
                <button
                  onClick={() => setIsEditOpen(false)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleEditSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-400 block mb-1">
                      Income Title
                    </label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-400 block mb-1">
                      Amount ({settings.currency})
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={amount || ""}
                      onChange={(e) => setAmount(Number(e.target.value))}
                      className="input-field font-mono font-bold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-400 block mb-1">
                      Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="input-field bg-white"
                    >
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-400 block mb-1">
                      Deposit Account Node
                    </label>
                    <select
                      required
                      value={accountId}
                      onChange={(e) => setAccountId(e.target.value)}
                      className="input-field bg-white"
                    >
                      {accounts.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name} ({settings.currency}
                          {a.balance})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-400 block mb-1">
                      Payment Date
                    </label>
                    <input
                      type="date"
                      required
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-400 block mb-1">
                      Deposit Pipeline
                    </label>
                    <select
                      value={recurring}
                      onChange={(e) =>
                        setRecurring(e.target.value as RecurringType)
                      }
                      className="input-field bg-white"
                    >
                      <option value="One Time">One-time Settlement</option>
                      <option value="Weekly">Weekly Stream</option>
                      <option value="Monthly">Monthly Salary Pipeline</option>
                      <option value="Yearly">Yearly Dividend/Payout</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1">
                    Notes / Ledger Comment (Optional)
                  </label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="input-field h-20 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-brand-500 hover:bg-brand-600 text-white rounded-xl font-bold flex items-center justify-center space-x-2 shadow-lg shadow-brand-500/15"
                >
                  <span>Apply Ledger Adjustments</span>
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
