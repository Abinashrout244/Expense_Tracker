import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { motion, AnimatePresence } from "motion/react";
import {
  TrendingDown,
  Plus,
  Trash2,
  Edit3,
  X,
  Search,
  Filter,
  Image as ImageIcon,
  Tag,
  Wallet,
  Calendar,
  CreditCard,
  FileText,
  AlertTriangle,
  Grid,
} from "lucide-react";
import { RootState } from "../app/store";
import {
  addExpense,
  editExpense,
  deleteExpense,
} from "../features/financeSlice";
import { Expense } from "../types";

export default function Expenses() {
  const dispatch = useDispatch();
  const { expenses, accounts, settings } = useSelector(
    (state: RootState) => state.finance,
  );

  // Modal States
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  // Form Fields
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState<number>(0);
  const [category, setCategory] = useState("Food");
  const [accountId, setAccountId] = useState("");
  const [subAccountId, setSubAccountId] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [paymentMethod, setPaymentMethod] = useState("Debit Card");
  const [description, setDescription] = useState("");
  const [receiptImage, setReceiptImage] = useState<string>("");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [notes, setNotes] = useState("");

  // Search & Filter States
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");
  const [filterAccount, setFilterAccount] = useState("All");
  const [sortBy, setSortBy] = useState<
    "date-desc" | "date-asc" | "amount-desc" | "amount-asc"
  >("date-desc");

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
  const paymentMethods = [
    "Debit Card",
    "Credit Card",
    "Cash",
    "Apple Pay",
    "Google Pay",
    "UPI",
    "Net Banking",
    "Autopay",
  ];

  // Subaccount dynamic mapping based on selected Account
  const selectedAccObj = accounts.find((a) => a.id === accountId);
  const subAccountsAvailable = selectedAccObj ? selectedAccObj.subAccounts : [];

  // Image Conversion
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setReceiptImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setReceiptImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim().toLowerCase())) {
      setTags([...tags, tagInput.trim().toLowerCase()]);
      setTagInput("");
    }
  };

  const handleRemoveTag = (t: string) => {
    setTags(tags.filter((item) => item !== t));
  };

  // Form Submissions
  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || amount <= 0 || !accountId) return;

    dispatch(
      addExpense({
        title,
        amount: Number(amount),
        category,
        accountId,
        subAccountId: subAccountId || undefined,
        date,
        paymentMethod,
        description,
        receiptImage: receiptImage || undefined,
        tags,
        notes,
      }),
    );

    // Reset fields
    setTitle("");
    setAmount(0);
    setCategory("Food");
    setAccountId("");
    setSubAccountId("");
    setDate(new Date().toISOString().split("T")[0]);
    setPaymentMethod("Debit Card");
    setDescription("");
    setReceiptImage("");
    setTags([]);
    setNotes("");
    setIsAddOpen(false);
  };

  const handleEditClick = (exp: Expense) => {
    setSelectedExpense(exp);
    setTitle(exp.title);
    setAmount(exp.amount);
    setCategory(exp.category);
    setAccountId(exp.accountId);
    setSubAccountId(exp.subAccountId || "");
    setDate(exp.date);
    setPaymentMethod(exp.paymentMethod);
    setDescription(exp.description);
    setReceiptImage(exp.receiptImage || "");
    setTags(exp.tags);
    setNotes(exp.notes);
    setIsEditOpen(true);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedExpense || !title.trim() || amount <= 0 || !accountId) return;

    dispatch(
      editExpense({
        id: selectedExpense.id,
        title,
        amount: Number(amount),
        category,
        accountId,
        subAccountId: subAccountId || undefined,
        date,
        paymentMethod,
        description,
        receiptImage: receiptImage || undefined,
        tags,
        notes,
      }),
    );

    setIsEditOpen(false);
    setSelectedExpense(null);
  };

  const handleDelete = (id: string) => {
    if (
      window.confirm(
        "Delete this expense? This will refund the amount back into your account balance.",
      )
    ) {
      dispatch(deleteExpense(id));
    }
  };

  // Filtering & Sorting pipeline
  const filteredExpenses = expenses
    .filter((exp) => {
      const matchSearch =
        exp.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        exp.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        exp.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        exp.tags.some((t) =>
          t.toLowerCase().includes(searchQuery.toLowerCase()),
        );
      const matchCat =
        filterCategory === "All" || exp.category === filterCategory;
      const matchAcc =
        filterAccount === "All" || exp.accountId === filterAccount;
      return matchSearch && matchCat && matchAcc;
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
  const hasActiveFilters =
    searchQuery !== "" ||
    filterCategory !== "All" ||
    filterAccount !== "All" ||
    sortBy !== "date-desc";

  return (
    <div className="space-y-8 font-sans select-none">
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div>
          <h2 className="font-display font-extrabold text-2xl tracking-tight text-slate-800 dark:text-zinc-100">
            Ledger Outflows & Expenses
          </h2>
          <p className="text-sm text-slate-500 dark:text-zinc-400">
            Log and review your capital expenditures, attach visual invoice
            receipts, and tag nodes
          </p>
        </div>

        <button
          onClick={() => {
            if (accounts.length === 0) {
              alert(
                "Please create a financial account node before recording expenses.",
              );
              return;
            }
            setAccountId(accounts[0].id);
            setSubAccountId(accounts[0].subAccounts[0]?.id || "");
            setIsAddOpen(true);
          }}
          className="flex items-center space-x-2 px-4 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl text-xs transition duration-150 shadow-md shadow-brand-500/15"
        >
          <Plus className="w-4 h-4" />
          <span>Record Expense Outflow</span>
        </button>
      </div>

      {/* FILTER & CONTROL PANEL */}
      <div className="glass-card p-4 sm:p-5 flex flex-col lg:flex-row gap-4 items-stretch lg:items-center bg-white dark:bg-zinc-900/90 border border-slate-100 dark:border-zinc-800/80 rounded-2xl shadow-sm overflow-hidden">
        {/* Filter Controls Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 flex-1">
          {/* Search Input */}
          <div className="relative w-full">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="w-4 h-4 text-slate-400 dark:text-zinc-500" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title, tag..."
              className="w-full pl-9 pr-3 py-2.5 text-xs font-semibold text-slate-700 dark:text-zinc-200 bg-slate-50 dark:bg-zinc-950/40 border border-slate-200/80 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition shadow-inner"
            />
          </div>

          {/* Category Filter */}
          <div className="w-full">
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="w-full px-3 py-2.5 text-xs font-bold text-slate-600 dark:text-zinc-300 bg-slate-50 dark:bg-zinc-950/60 border border-slate-200/80 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition cursor-pointer"
            >
              <option value="All">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Account Filter */}
          <div className="w-full">
            <select
              value={filterAccount}
              onChange={(e) => setFilterAccount(e.target.value)}
              className="w-full px-3 py-2.5 text-xs font-bold text-slate-600 dark:text-zinc-300 bg-slate-50 dark:bg-zinc-950/60 border border-slate-200/80 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition cursor-pointer"
            >
              <option value="All">All Accounts</option>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Selector */}
          <div className="w-full">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full px-3 py-2.5 text-xs font-bold text-slate-600 dark:text-zinc-300 bg-slate-50 dark:bg-zinc-950/60 border border-slate-200/80 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition cursor-pointer"
            >
              <option value="date-desc">Newest First</option>
              <option value="date-asc">Oldest First</option>
              <option value="amount-desc">Highest Amount</option>
              <option value="amount-asc">Lowest Amount</option>
            </select>
          </div>
        </div>

        {/* Conditionally Rendered Clear Filter Action Button */}
        <AnimatePresence>
          {hasActiveFilters && (
            <motion.div
              initial={{ opacity: 0, x: 20, width: 0 }}
              animate={{ opacity: 1, x: 0, width: "auto" }}
              exit={{ opacity: 0, x: 20, width: 0 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="lg:border-l lg:border-slate-100 lg:dark:border-zinc-800/80 lg:pl-4 flex-shrink-0 origin-right"
            >
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setFilterCategory("All");
                  setFilterAccount("All");
                  setSortBy("date-desc");
                }}
                className="w-full lg:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-bold text-slate-500 hover:text-rose-500 dark:text-zinc-400 dark:hover:text-rose-400 bg-slate-100/60 hover:bg-rose-50 dark:bg-zinc-800/40 dark:hover:bg-rose-950/20 border border-transparent hover:border-rose-200/40 dark:hover:border-rose-900/30 rounded-xl transition duration-150 whitespace-nowrap"
              >
                <X className="w-3.5 h-3.5" />
                <span>Clear Filters</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* EXPENSES GRID CONTAINER */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredExpenses.length === 0 ? (
          <div className="col-span-full text-center py-12 text-slate-400 dark:text-zinc-500 text-sm">
            No matching expense outflows logged. Adjust your filters or log a
            new record!
          </div>
        ) : (
          filteredExpenses.map((exp) => {
            const linkedAcc = accounts.find((a) => a.id === exp.accountId);
            const linkedSub = linkedAcc?.subAccounts.find(
              (s) => s.id === exp.subAccountId,
            );
            return (
              <motion.div
                key={exp.id}
                layout
                className="glass-card p-5 border border-slate-150 flex flex-col justify-between hover:shadow-md transition"
              >
                <div>
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider bg-slate-100 dark:bg-zinc-800 dark:text-zinc-400 px-2 py-0.5 rounded-md">
                      {exp.category}
                    </span>
                    <span className="font-mono text-base font-extrabold text-rose-500">
                      -{settings.currency}
                      {exp.amount.toLocaleString()}
                    </span>
                  </div>

                  <h3 className="font-bold text-sm text-slate-850 dark:text-zinc-100 mt-3">
                    {exp.title}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    {exp.description || "No description provided"}
                  </p>

                  {/* Linked nodes */}
                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="text-[10px] font-semibold text-slate-500 bg-slate-50 border border-slate-200/50 dark:bg-zinc-950/20 dark:border-zinc-800/80 px-2.5 py-1 rounded-lg inline-flex items-center">
                      <Wallet className="w-3 h-3 mr-1" />
                      {linkedAcc ? linkedAcc.name : "Unknown Account"}
                      {linkedSub ? ` (${linkedSub.name})` : ""}
                    </span>
                    <span className="text-[10px] font-semibold text-slate-500 bg-slate-50 border border-slate-200/50 dark:bg-zinc-950/20 dark:border-zinc-800/80 px-2.5 py-1 rounded-lg inline-flex items-center">
                      <CreditCard className="w-3 h-3 mr-1" />
                      {exp.paymentMethod}
                    </span>
                    <span className="text-[10px] font-semibold text-slate-500 bg-slate-50 border border-slate-200/50 dark:bg-zinc-950/20 dark:border-zinc-800/80 px-2.5 py-1 rounded-lg inline-flex items-center">
                      <Calendar className="w-3 h-3 mr-1" />
                      {exp.date}
                    </span>
                  </div>

                  {/* Tags */}
                  {exp.tags.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1 items-center">
                      <Tag className="w-3 h-3 text-brand-500 shrink-0" />
                      {exp.tags.map((t) => (
                        <span
                          key={t}
                          className="text-[9px] font-bold text-brand-600 bg-brand-50 dark:bg-brand-950/10 dark:text-brand-500 px-2 py-0.5 rounded"
                        >
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Bottom area with actions & image preview trigger */}
                <div className="mt-5 pt-3.5 border-t border-slate-100 dark:border-zinc-850/50 flex justify-between items-center">
                  <div>
                    {exp.receiptImage ? (
                      <button
                        onClick={() =>
                          setPreviewImage(exp.receiptImage || null)
                        }
                        className="text-xs text-brand-500 hover:text-brand-600 font-bold inline-flex items-center space-x-1"
                      >
                        <ImageIcon className="w-3.5 h-3.5 mr-1" />
                        <span>View Receipt</span>
                      </button>
                    ) : (
                      <span className="text-[10px] text-slate-400 font-medium">
                        No receipt attached
                      </span>
                    )}
                  </div>

                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleEditClick(exp)}
                      className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(exp.id)}
                      className="p-1 text-slate-400 hover:text-rose-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      {/* MODALS */}
      <AnimatePresence>
        {/* ADD EXPENSE MODAL */}
        {isAddOpen && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 md:pt-16 pt-36">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-2xl bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-slate-100 dark:border-zinc-800 shadow-xl overflow-y-auto max-h-[60vh] md:max-h-[75vh]  scrollbar-hide"
            >
              <div className="flex justify-between items-center mb-4 border-b border-slate-100 dark:border-zinc-800 pb-3">
                <h3 className="font-display font-bold text-base text-slate-850 dark:text-zinc-100 flex items-center space-x-2">
                  <TrendingDown className="w-5 h-5 text-rose-500" />
                  <span>Log Capital Expenditure</span>
                </h3>
                <button
                  onClick={() => setIsAddOpen(false)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAddSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-400 block mb-1">
                      Expense Title
                    </label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g., Starbucks Coffee, Amazon Server"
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
                      placeholder="e.g., 15"
                      className="input-field font-mono font-bold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {/* Category */}
                  <div>
                    <label className="block mb-2 text-sm font-medium text-slate-300">
                      Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white shadow-lg transition-all duration-200 outline-none hover:border-blue-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
                    >
                      {categories.map((cat) => (
                        <option
                          key={cat}
                          value={cat}
                          className="bg-slate-900 text-white"
                        >
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Funding Account */}
                  <div>
                    <label className="block mb-2 text-sm font-medium text-slate-300">
                      Funding Account
                    </label>
                    <select
                      required
                      value={accountId}
                      onChange={(e) => {
                        setAccountId(e.target.value);
                        setSubAccountId("");
                      }}
                      className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white shadow-lg transition-all duration-200 outline-none hover:border-blue-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
                    >
                      <option value="" className="bg-slate-900">
                        -- Select Account --
                      </option>

                      {accounts.map((a) => (
                        <option
                          key={a.id}
                          value={a.id}
                          className="bg-slate-900"
                        >
                          {a.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Funding Sub-Pot */}
                  <div>
                    <label className="block mb-2 text-sm font-medium text-slate-300">
                      Funding Sub-Pot
                    </label>
                    <select
                      value={subAccountId}
                      onChange={(e) => setSubAccountId(e.target.value)}
                      disabled={!accountId}
                      className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white shadow-lg transition-all duration-200 outline-none hover:border-blue-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <option value="" className="bg-slate-900">
                        -- Main Account Cash --
                      </option>

                      {subAccountsAvailable.map((s) => (
                        <option
                          key={s.id}
                          value={s.id}
                          className="bg-slate-900"
                        >
                          {s.name} ({settings.currency}
                          {s.balance})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-400 block mb-1">
                      Transaction Date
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
                    <label className="block mb-2 text-sm font-medium text-slate-300">
                      Payment Channel
                    </label>

                    <div className="relative">
                      <select
                        value={paymentMethod}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="w-full appearance-none rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 pr-10 text-white shadow-lg transition-all duration-200 hover:border-blue-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 outline-none"
                      >
                        {paymentMethods.map((p) => (
                          <option
                            key={p}
                            value={p}
                            className="bg-slate-900 text-white"
                          >
                            {p}
                          </option>
                        ))}
                      </select>

                      <svg
                        className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Drag and Drop Receipt image area */}
                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1.5">
                    Attach Physical Receipt invoice (drag & drop or click)
                  </label>
                  <div
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                    className="border-2 border-dashed border-slate-200 dark:border-zinc-850 hover:border-brand-500 rounded-xl p-5 text-center cursor-pointer transition relative group"
                  >
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    {receiptImage ? (
                      <div className="flex items-center justify-center space-x-3">
                        <img
                          src={receiptImage}
                          alt="Receipt Preview"
                          className="w-16 h-16 object-cover rounded-lg border"
                        />
                        <div className="text-left">
                          <span className="text-xs font-bold text-slate-800 dark:text-zinc-200 block">
                            Invoice Image Encoded
                          </span>
                          <button
                            type="button"
                            onClick={() => setReceiptImage("")}
                            className="text-[10px] text-rose-500 hover:text-rose-600 font-bold mt-1"
                          >
                            Remove Attachment
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center space-y-1.5">
                        <ImageIcon className="w-8 h-8 text-slate-400 group-hover:text-brand-500 transition" />
                        <span className="text-xs font-semibold text-slate-500">
                          Select receipt image or drag file here
                        </span>
                        <span className="text-[10px] text-slate-400">
                          Supported formats: JPEG, PNG, WEBP
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Tags input */}
                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1">
                    Tags
                  </label>
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddTag();
                        }
                      }}
                      placeholder="e.g., subscription, travel (hit enter or click add)"
                      className="input-field"
                    />
                    <button
                      type="button"
                      onClick={handleAddTag}
                      className="px-4 bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-200 rounded-xl font-bold text-xs"
                    >
                      Add
                    </button>
                  </div>
                  {tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2.5">
                      {tags.map((t) => (
                        <span
                          key={t}
                          className="text-xs font-bold text-brand-600 bg-brand-50 dark:bg-brand-950/20 dark:text-brand-500 px-2.5 py-1 rounded-lg flex items-center space-x-1"
                        >
                          <span>#{t}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveTag(t)}
                            className="text-slate-400 hover:text-rose-500"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1">
                    Expenditure Details (Description)
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="e.g., standard subscription invoice, dining out notes"
                    className="input-field h-20 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-brand-500 hover:bg-brand-600 text-white rounded-xl font-bold flex items-center justify-center space-x-2 shadow-lg shadow-brand-500/15"
                >
                  <TrendingDown className="w-4 h-4" />
                  <span>Execute Settlement Outflow</span>
                </button>
              </form>
            </motion.div>
          </div>
        )}

        {/* EDIT EXPENSE MODAL */}
        {isEditOpen && selectedExpense && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 pt-42 md:pt-22 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-2xl bg-white dark:bg-zinc-900 rounded-2xl p-5 sm:p-6 border border-slate-100 dark:border-zinc-800 shadow-xl max-h-[70vh] md:max-h-[85vh] flex flex-col overflow-hidden"
            >
              {/* Modal Header */}
              <div className="flex justify-between items-center mb-4 border-b border-slate-100 dark:border-zinc-800/80 pb-3 flex-shrink-0">
                <h3 className="font-display font-extrabold text-base sm:text-lg text-slate-800 dark:text-zinc-100 flex items-center gap-2 tracking-tight min-w-0">
                  <Edit3 className="w-5 h-5 text-indigo-500 flex-shrink-0" />
                  <span className="truncate">
                    Modify Outflow Entry: {selectedExpense.title}
                  </span>
                </h3>
                <button
                  onClick={() => setIsEditOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800/60 transition flex-shrink-0"
                  aria-label="Close modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable Form Container */}
              <form
                onSubmit={handleEditSubmit}
                className="space-y-4 overflow-y-auto pr-1 -mr-1 flex-1 py-1 scrollbar-hide"
              >
                {/* ROW 1: EXPENSE TITLE & AMOUNT */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 dark:text-zinc-400 block">
                      Expense Title
                    </label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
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
                        className="w-full font-mono font-bold text-sm text-slate-800 dark:text-zinc-100 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-lg py-2.5 pl-7 pr-3 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition shadow-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* ROW 2: FUNDING DETAILS (PREMIUM STRUCTURE) */}
                <div className="bg-slate-50/50 dark:bg-zinc-950/40 border border-slate-100 dark:border-zinc-800/60 rounded-xl p-3.5 space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-indigo-500 dark:text-indigo-400 block mb-2">
                    Asset Allocations
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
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
                        Funding Account
                      </label>
                      <select
                        required
                        value={accountId}
                        onChange={(e) => {
                          setAccountId(e.target.value);
                          setSubAccountId("");
                        }}
                        className="w-full text-xs font-semibold text-slate-700 dark:text-zinc-200 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition shadow-sm cursor-pointer"
                      >
                        {accounts.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500 dark:text-zinc-400 block">
                        Funding Sub-Pot
                      </label>
                      <select
                        value={subAccountId}
                        onChange={(e) => setSubAccountId(e.target.value)}
                        className="w-full text-xs font-semibold text-slate-700 dark:text-zinc-200 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition shadow-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                        disabled={!accountId}
                      >
                        <option value="">-- Main Account Cash --</option>
                        {subAccountsAvailable.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name} ({settings.currency}
                            {s.balance.toLocaleString()})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* ROW 3: DATE & METHOD */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 dark:text-zinc-400 block">
                      Transaction Date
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
                      Payment Channel
                    </label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-full text-xs font-semibold text-slate-700 dark:text-zinc-200 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition shadow-sm cursor-pointer"
                    >
                      {paymentMethods.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* ROW 4: DROPZONE RECEIPT */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 dark:text-zinc-400 block">
                    Attach Physical Receipt invoice{" "}
                    <span className="text-slate-400 font-normal">
                      (drag & drop or click)
                    </span>
                  </label>
                  <div
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                    className="border-2 border-dashed border-slate-200 dark:border-zinc-800/80 hover:border-brand-500 dark:hover:border-brand-400 rounded-xl p-4 text-center cursor-pointer transition relative group bg-slate-50/30 dark:bg-zinc-950/10"
                  >
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                    {receiptImage ? (
                      <div className="flex items-center justify-center gap-3 relative z-20">
                        <img
                          src={receiptImage}
                          alt="Receipt Preview"
                          className="w-14 h-14 object-cover rounded-lg border border-slate-200 dark:border-zinc-700 shadow-sm"
                        />
                        <div className="text-left">
                          <span className="text-xs font-bold text-slate-800 dark:text-zinc-200 block">
                            Invoice Image Encoded
                          </span>
                          <button
                            type="button"
                            onClick={() => setReceiptImage("")}
                            className="text-[10px] text-rose-500 hover:text-rose-600 dark:text-rose-400 dark:hover:text-rose-300 font-bold mt-0.5 relative z-30"
                          >
                            Remove Attachment
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center gap-1">
                        <ImageIcon className="w-7 h-7 text-slate-400 group-hover:text-brand-500 transition" />
                        <span className="text-xs font-semibold text-slate-500 dark:text-zinc-400">
                          Select receipt image or drag file here
                        </span>
                        <span className="text-[10px] text-slate-400 dark:text-zinc-500">
                          Supported formats: JPEG, PNG, WEBP
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* ROW 5: TAGS MANAGEMENT */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 dark:text-zinc-400 block">
                    Tags
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddTag();
                        }
                      }}
                      placeholder="e.g., subscription, travel"
                      className="w-full text-sm font-semibold text-slate-700 dark:text-zinc-200 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition shadow-sm"
                    />
                    <button
                      type="button"
                      onClick={handleAddTag}
                      className="px-4 bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-200 rounded-xl font-bold text-xs hover:bg-slate-200 dark:hover:bg-zinc-700/80 transition"
                    >
                      Add
                    </button>
                  </div>
                  {tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1.5">
                      {tags.map((t) => (
                        <span
                          key={t}
                          className="text-xs font-bold text-brand-600 bg-brand-50 dark:bg-brand-950/20 dark:text-brand-400 px-2.5 py-1 rounded-lg flex items-center gap-1 shadow-sm"
                        >
                          <span>#{t}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveTag(t)}
                            className="text-slate-400 hover:text-rose-500 dark:hover:text-rose-400 transition"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* ROW 6: DESCRIPTION DESCRIPTION */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 dark:text-zinc-400 block">
                    Expenditure Details{" "}
                    <span className="text-slate-400 font-normal">
                      (Description)
                    </span>
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full text-sm font-semibold text-slate-700 dark:text-zinc-200 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-lg p-2.5 h-20 resize-none focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition shadow-sm"
                  />
                </div>

                {/* Footer Save Row Action */}
                <div className="pt-2 flex-shrink-0">
                  <button
                    type="submit"
                    className="w-full py-3 bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-md shadow-brand-500/10 hover:shadow-brand-500/20 transition duration-150"
                  >
                    <span>Apply Ledger Revisions</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {/* RECEIPT IMAGE PREVIEW MODAL */}
        {previewImage && (
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 pt-22"
            onClick={() => setPreviewImage(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative max-w-3xl w-full bg-white dark:bg-zinc-900 rounded-2xl p-3 shadow-2xl border"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setPreviewImage(null)}
                className="absolute right-4 top-4 p-2 bg-black/40 hover:bg-black/60 text-white rounded-full transition z-10"
              >
                <X className="w-5 h-5" />
              </button>
              <img
                src={previewImage}
                alt="Invoice Document Receipt"
                className="w-full h-auto max-h-[80vh] object-contain rounded-xl"
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
