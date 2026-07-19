import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { motion, AnimatePresence } from "motion/react";
import {
  CreditCard,
  Plus,
  Trash2,
  Edit3,
  ArrowRightLeft,
  ChevronRight,
  TrendingUp,
  FolderOpen,
  DollarSign,
} from "lucide-react";
import { RootState } from "../app/store";
import formatCurrency from "../utils/formatCurrency";
import {
  addAccount,
  updateAccount,
  deleteAccount,
  addSubAccount,
  updateSubAccount,
  deleteSubAccount,
  transferBalance,
} from "../features/financeSlice";

export default function Accounts() {
  const dispatch = useDispatch();
  const { accounts, settings } = useSelector(
    (state: RootState) => state.finance,
  );

  // States for modals
  const [isAddAccOpen, setIsAddAccOpen] = useState(false);
  const [newAccName, setNewAccName] = useState("");
  const [newAccBalance, setNewAccBalance] = useState<number>(0);

  const [isAddSubOpen, setIsAddSubOpen] = useState(false);
  const [activeAccId, setActiveAccId] = useState("");
  const [newSubName, setNewSubName] = useState("");
  const [newSubBalance, setNewSubBalance] = useState<number>(0);

  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [fromAcc, setFromAcc] = useState("");
  const [fromSub, setFromSub] = useState("");
  const [toAcc, setToAcc] = useState("");
  const [toSub, setToSub] = useState("");
  const [transferAmt, setTransferAmt] = useState<number>(0);
  const [transferNotes, setTransferNotes] = useState("");

  // States for editing
  const [editingAccId, setEditingAccId] = useState("");
  const [editingAccName, setEditingAccName] = useState("");

  const [editingSubId, setEditingSubId] = useState("");
  const [editingSubAccId, setEditingSubAccId] = useState("");
  const [editingSubName, setEditingSubName] = useState("");

  // Handlers
  const handleCreateAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAccName.trim()) return;
    dispatch(
      addAccount({ name: newAccName, initialBalance: Number(newAccBalance) }),
    );
    setNewAccName("");
    setNewAccBalance(0);
    setIsAddAccOpen(false);
  };

  const handleCreateSubAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubName.trim() || !activeAccId) return;
    dispatch(
      addSubAccount({
        accountId: activeAccId,
        name: newSubName,
        balance: Number(newSubBalance),
      }),
    );
    setNewSubName("");
    setNewSubBalance(0);
    setIsAddSubOpen(false);
  };

  const handleTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fromAcc || !toAcc || transferAmt <= 0) return;
    dispatch(
      transferBalance({
        fromAccountId: fromAcc,
        fromSubAccountId: fromSub || undefined,
        toAccountId: toAcc,
        toSubAccountId: toSub || undefined,
        amount: Number(transferAmt),
        notes: transferNotes,
      }),
    );
    setTransferAmt(0);
    setTransferNotes("");
    setFromAcc("");
    setFromSub("");
    setToAcc("");
    setToSub("");
    setIsTransferOpen(false);
  };

  const handleSaveAccountEdit = (id: string) => {
    if (!editingAccName.trim()) return;
    dispatch(updateAccount({ id, name: editingAccName }));
    setEditingAccId("");
  };

  const handleSaveSubAccountEdit = (accId: string, subId: string) => {
    if (!editingSubName.trim()) return;
    dispatch(
      updateSubAccount({
        accountId: accId,
        subAccountId: subId,
        name: editingSubName,
      }),
    );
    setEditingSubId("");
  };

  const totalFunds = accounts.reduce((sum, a) => sum + a.balance, 0);

  return (
    <div className="space-y-8 font-sans select-none">
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div>
          <h2 className="font-display font-extrabold text-2xl tracking-tight text-slate-800 dark:text-zinc-100">
            Vault Accounts & Sub-Pots
          </h2>
          <p className="text-sm text-slate-500 dark:text-zinc-400">
            Configure infinite financial nodes, liquid pots, and relocation
            pipelines
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setIsTransferOpen(true)}
            className="flex items-center space-x-2 px-4 py-2.5 bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-200 font-bold rounded-xl text-xs transition duration-150"
          >
            <ArrowRightLeft className="w-4 h-4" />
            <span>Transfer Balance</span>
          </button>
          <button
            onClick={() => setIsAddAccOpen(true)}
            className="flex items-center space-x-2 px-4 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl text-xs transition duration-150 shadow-md shadow-brand-500/15"
          >
            <Plus className="w-4 h-4" />
            <span>Create Account</span>
          </button>
        </div>
      </div>

      {/* OVERALL SUMMARY BANNER */}
      <div className="glass-card p-6 bg-gradient-to-tr from-zinc-900 to-zinc-850 text-white border-none shadow-xl flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div className="flex items-center space-x-4">
          <div className="p-3.5 bg-brand-500 rounded-2xl text-white">
            <CreditCard className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-mono tracking-wider text-emerald-300 block uppercase">
              Aggregate Liquid Net Worth
            </span>
            <span className="font-mono font-bold text-3xl">
              {formatCurrency(totalFunds, settings.currency)}
            </span>
          </div>
        </div>
        <div className="text-sm text-slate-400 dark:text-zinc-400 max-w-sm">
          Physical wallets, digital banks, and savings reserves are isolated
          securely offline.
        </div>
      </div>

      {/* ACCOUNTS CARDS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {accounts.map((acc) => (
          <motion.div
            key={acc.id}
            layout
            className="glass-card p-6 border border-slate-150 flex flex-col justify-between"
          >
            {/* Account Header info */}
            <div>
              <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 justify-between items-start w-full">
                {/* Left Side: Account Info / Edit Action Container */}
                <div className="flex-1 w-full sm:w-auto">
                  {editingAccId === acc.id ? (
                    <div className="flex flex-col xs:flex-row items-stretch xs:items-center gap-2 w-full max-w-md">
                      <input
                        type="text"
                        value={editingAccName}
                        onChange={(e) => setEditingAccName(e.target.value)}
                        className="input-field py-1 px-2.5 text-sm font-semibold w-full xs:max-w-[200px]"
                      />
                      <div className="flex items-center gap-4 px-1">
                        <button
                          onClick={() => handleSaveAccountEdit(acc.id)}
                          className="text-xs font-bold text-brand-500 hover:text-brand-600 transition whitespace-nowrap"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => setEditingAccId("")}
                          className="text-xs font-bold text-slate-400 hover:text-slate-500 transition whitespace-nowrap"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-start gap-2 flex-wrap">
                      <div className="flex ">
                        <h3 className="font-display font-extrabold text-base md:text-lg text-slate-800 dark:text-zinc-100 break-words max-w-[250px] sm:max-w-none">
                          {acc.name}
                        </h3>
                        <button
                          onClick={() => {
                            setEditingAccId(acc.id);
                            setEditingAccName(acc.name);
                          }}
                          className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 rounded transition"
                          aria-label="Edit account name"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mt-1">
                        Node ID: {acc.id}
                      </span>
                    </div>
                  )}
                </div>

                {/* Right Side: Balance & Delete Trigger */}
                <div className="text-left sm:text-right w-full sm:w-auto flex flex-row sm:flex-col justify-between sm:justify-start items-center sm:items-end gap-2 sm:gap-0 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100 dark:border-zinc-800/50">
                  <span className="font-mono font-bold text-lg md:text-xl text-slate-800 dark:text-zinc-100 block order-1 sm:order-none">
                    {formatCurrency(acc.balance, settings.currency)}
                  </span>
                  <button
                    onClick={() => dispatch(deleteAccount(acc.id))}
                    className="text-xs text-rose-500 hover:text-rose-600 font-semibold inline-flex items-center gap-1 sm:mt-1 transition"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Delete Node</span>
                  </button>
                </div>
              </div>

              {/* Subaccounts Nesting section */}
              <div className="mt-6 border-t border-slate-100 dark:border-zinc-800/80 pt-4">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider inline-flex items-center space-x-1">
                    <FolderOpen className="w-3.5 h-3.5" />
                    <span>Nested Pots ({acc.subAccounts.length})</span>
                  </span>
                  <button
                    onClick={() => {
                      setActiveAccId(acc.id);
                      setIsAddSubOpen(true);
                    }}
                    className="text-xs font-bold text-brand-500 hover:text-brand-600 inline-flex items-center space-x-1 transition"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Sub-Pot</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {acc.subAccounts.map((sub) => (
                    <div
                      key={sub.id}
                      className="flex justify-between items-center p-2.5 rounded-xl bg-slate-50 dark:bg-zinc-950/20 hover:bg-slate-100/70 dark:hover:bg-zinc-800/20 transition"
                    >
                      {editingSubId === sub.id ? (
                        <div className="flex items-center space-x-2">
                          <input
                            type="text"
                            value={editingSubName}
                            onChange={(e) => setEditingSubName(e.target.value)}
                            className="input-field py-1 text-xs font-semibold max-w-[150px]"
                          />
                          <button
                            onClick={() =>
                              handleSaveSubAccountEdit(acc.id, sub.id)
                            }
                            className="text-xs font-bold text-brand-500 hover:text-brand-600"
                          >
                            Save
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center space-x-1.5">
                          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                          <span className="text-xs font-bold text-slate-700 dark:text-zinc-200">
                            {sub.name}
                          </span>
                          <button
                            onClick={() => {
                              setEditingSubId(sub.id);
                              setEditingSubAccId(acc.id);
                              setEditingSubName(sub.name);
                            }}
                            className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200"
                          >
                            <Edit3 className="w-3 h-3" />
                          </button>
                        </div>
                      )}

                      <div className="flex items-center space-x-3 text-right">
                        <span className="font-mono text-xs font-semibold text-slate-700 dark:text-zinc-300">
                          {settings.currency}
                          {sub.balance.toLocaleString()}
                        </span>
                        <button
                          onClick={() =>
                            dispatch(
                              deleteSubAccount({
                                accountId: acc.id,
                                subAccountId: sub.id,
                              }),
                            )
                          }
                          className="text-slate-400 hover:text-rose-500"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* MODALS */}
      <AnimatePresence>
        {/* ADD ACCOUNT MODAL */}
        {isAddAccOpen && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-slate-100 dark:border-zinc-800 shadow-xl"
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-display font-bold text-base text-slate-850 dark:text-zinc-100">
                  Create New Account
                </h3>
                <button
                  onClick={() => setIsAddAccOpen(false)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateAccount} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1">
                    Account Title
                  </label>
                  <input
                    type="text"
                    required
                    value={newAccName}
                    onChange={(e) => setNewAccName(e.target.value)}
                    placeholder="e.g., SBI checking, Chase Saving"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1">
                    Starting Balance ({settings.currency})
                  </label>
                  <input
                    type="number"
                    value={newAccBalance || ""}
                    onChange={(e) => setNewAccBalance(Number(e.target.value))}
                    placeholder="0"
                    className="input-field"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3 bg-brand-500 hover:bg-brand-600 text-white rounded-xl font-bold"
                >
                  Create Account
                </button>
              </form>
            </motion.div>
          </div>
        )}

        {/* ADD SUB ACCOUNT MODAL */}
        {isAddSubOpen && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-slate-100 dark:border-zinc-800 shadow-xl"
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-display font-bold text-base text-slate-850 dark:text-zinc-100">
                  Create Sub-Pot
                </h3>
                <button
                  onClick={() => setIsAddSubOpen(false)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateSubAccount} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1">
                    Pot Title
                  </label>
                  <input
                    type="text"
                    required
                    value={newSubName}
                    onChange={(e) => setNewSubName(e.target.value)}
                    placeholder="e.g., Emergency Fund, Rent reserve"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1">
                    Pot Balance ({settings.currency})
                  </label>
                  <input
                    type="number"
                    value={newSubBalance || ""}
                    onChange={(e) => setNewSubBalance(Number(e.target.value))}
                    placeholder="0"
                    className="input-field"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3 bg-brand-500 hover:bg-brand-600 text-white rounded-xl font-bold"
                >
                  Add Sub-Pot
                </button>
              </form>
            </motion.div>
          </div>
        )}

        {/* TRANSFER BALANCE MODAL */}
        {isTransferOpen && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center px-3 pb-5 sm:p-4  pt-40 md:pt-16 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg bg-white dark:bg-zinc-900 rounded-2xl p-5 sm:p-6 border border-slate-100 dark:border-zinc-800 shadow-xl max-h-[70vh] md:max-h-[calc(100vh-2rem)] flex flex-col overflow-hidden"
            >
              {/* Modal Header */}
              <div className="flex justify-between items-center mb-4 flex-shrink-0">
                <h3 className="font-display font-extrabold text-base sm:text-lg text-slate-800 dark:text-zinc-100 tracking-tight">
                  Internal Money Relocate Pipeline
                </h3>
                <button
                  onClick={() => setIsTransferOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800/60 transition"
                  aria-label="Close transfer modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable Form Body */}
              <form
                onSubmit={handleTransfer}
                className="space-y-4 overflow-y-auto pr-1 -mr-1 flex-1 py-1"
              >
                {/* SOURCE SELECTORS */}
                <div className="bg-slate-50/50 dark:bg-zinc-950/40 border border-slate-100 dark:border-zinc-800/60 rounded-xl p-3.5 space-y-3.5">
                  <div className="text-[10px] font-bold uppercase tracking-widest text-brand-500/90 dark:text-brand-400">
                    Origin Details
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500 dark:text-zinc-400 block">
                        Source Account
                      </label>
                      <select
                        required
                        value={fromAcc}
                        onChange={(e) => {
                          setFromAcc(e.target.value);
                          setFromSub("");
                        }}
                        className="w-full text-xs font-semibold text-slate-700 dark:text-zinc-200 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition shadow-sm cursor-pointer"
                      >
                        <option value="">-- Choose Account --</option>
                        {accounts.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.name} ({settings.currency}
                            {a.balance.toLocaleString()})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500 dark:text-zinc-400 block">
                        Source Pot{" "}
                        <span className="text-slate-400 font-normal">
                          (Optional)
                        </span>
                      </label>
                      <select
                        value={fromSub}
                        onChange={(e) => setFromSub(e.target.value)}
                        className="w-full text-xs font-semibold text-slate-700 dark:text-zinc-200 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition shadow-sm disabled:opacity-50 disabled:bg-slate-100 disabled:dark:bg-zinc-900/40 disabled:cursor-not-allowed cursor-pointer"
                        disabled={!fromAcc}
                      >
                        <option value="">-- Main Account Cash --</option>
                        {accounts
                          .find((a) => a.id === fromAcc)
                          ?.subAccounts.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name} ({settings.currency}
                              {s.balance.toLocaleString()})
                            </option>
                          ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* DESTINATION SELECTORS */}
                <div className="bg-slate-50/50 dark:bg-zinc-950/40 border border-slate-100 dark:border-zinc-800/60 rounded-xl p-3.5 space-y-3.5">
                  <div className="text-[10px] font-bold uppercase tracking-widest text-emerald-500 dark:text-emerald-400">
                    Destination Details
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500 dark:text-zinc-400 block">
                        Target Account
                      </label>
                      <select
                        required
                        value={toAcc}
                        onChange={(e) => {
                          setToAcc(e.target.value);
                          setToSub("");
                        }}
                        className="w-full text-xs font-semibold text-slate-700 dark:text-zinc-200 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition shadow-sm cursor-pointer"
                      >
                        <option value="">-- Choose Account --</option>
                        {accounts.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.name} ({settings.currency}
                            {a.balance.toLocaleString()})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500 dark:text-zinc-400 block">
                        Target Pot{" "}
                        <span className="text-slate-400 font-normal">
                          (Optional)
                        </span>
                      </label>
                      <select
                        value={toSub}
                        onChange={(e) => setToSub(e.target.value)}
                        className="w-full text-xs font-semibold text-slate-700 dark:text-zinc-200 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition shadow-sm disabled:opacity-50 disabled:bg-slate-100 disabled:dark:bg-zinc-900/40 disabled:cursor-not-allowed cursor-pointer"
                        disabled={!toAcc}
                      >
                        <option value="">-- Main Account Cash --</option>
                        {accounts
                          .find((a) => a.id === toAcc)
                          ?.subAccounts.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name} ({settings.currency}
                              {s.balance.toLocaleString()})
                            </option>
                          ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* AMOUNT AND NOTES */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div className="sm:col-span-1 space-y-1">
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
                        value={transferAmt || ""}
                        onChange={(e) => setTransferAmt(Number(e.target.value))}
                        placeholder="0.00"
                        className="w-full font-mono font-bold text-sm text-slate-800 dark:text-zinc-100 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-lg py-2.5 pl-7 pr-3 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition shadow-sm"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2 space-y-1">
                    <label className="text-xs font-bold text-slate-500 dark:text-zinc-400 block">
                      Transfer Memo
                    </label>
                    <input
                      type="text"
                      value={transferNotes}
                      onChange={(e) => setTransferNotes(e.target.value)}
                      placeholder="e.g., funding vacation reserve"
                      className="w-full text-sm font-semibold text-slate-700 dark:text-zinc-200 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition shadow-sm"
                    />
                  </div>
                </div>

                {/* Submit Trigger Action */}
                <div className="pt-2 flex-shrink-0">
                  <button
                    type="submit"
                    className="w-full py-3 bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-md shadow-brand-500/10 hover:shadow-brand-500/20 transition duration-150"
                  >
                    <ArrowRightLeft className="w-4 h-4" />
                    <span>Execute Relocation Protocol</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Simple absolute close SVG
const X = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={2}
    stroke="currentColor"
    className={className}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M6 18L18 6M6 6l12 12"
    />
  </svg>
);
