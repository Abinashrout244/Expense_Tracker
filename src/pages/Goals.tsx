import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { motion, AnimatePresence } from "motion/react";
import {
  Target,
  Plus,
  Trash2,
  X,
  Calendar,
  PiggyBank,
  CheckCircle2,
  TrendingUp,
  ArrowRight,
} from "lucide-react";
import { RootState } from "../app/store";
import {
  addGoal,
  deleteGoal,
  contributeToGoal,
} from "../features/financeSlice";

export default function GoalsPage() {
  const dispatch = useDispatch();
  const { goals, accounts, settings } = useSelector(
    (state: RootState) => state.finance,
  );

  // Modals
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isFundOpen, setIsFundOpen] = useState(false);
  const [selectedGoalId, setSelectedGoalId] = useState("");

  // Add Form Fields
  const [name, setName] = useState("");
  const [targetAmount, setTargetAmount] = useState<number>(0);
  const [currentAmount, setCurrentAmount] = useState<number>(0);
  const [deadline, setDeadline] = useState("");

  // Contribution Fields
  const [fundingAcc, setFundingAcc] = useState("");
  const [fundingSub, setFundingSub] = useState("");
  const [contributionAmt, setContributionAmt] = useState<number>(0);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || targetAmount <= 0) return;

    dispatch(
      addGoal({
        name,
        targetAmount: Number(targetAmount),
        currentAmount: Number(currentAmount) || 0,
        deadline,
      }),
    );

    setName("");
    setTargetAmount(0);
    setCurrentAmount(0);
    setDeadline("");
    setIsAddOpen(false);
  };

  const handleFundSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGoalId || !fundingAcc || contributionAmt <= 0) return;

    dispatch(
      contributeToGoal({
        goalId: selectedGoalId,
        accountId: fundingAcc,
        subAccountId: fundingSub || undefined,
        amount: Number(contributionAmt),
      }),
    );

    setContributionAmt(0);
    setFundingAcc("");
    setFundingSub("");
    setIsFundOpen(false);
  };

  const handleDelete = (id: string) => {
    if (
      window.confirm(
        "Delete this savings goal? This will NOT refund money to your cash accounts.",
      )
    ) {
      dispatch(deleteGoal(id));
    }
  };

  return (
    <div className="space-y-8 font-sans select-none">
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div>
          <h2 className="font-display font-extrabold text-2xl tracking-tight text-slate-800 dark:text-zinc-100">
            Wealth & Saving Goals
          </h2>
          <p className="text-sm text-slate-500 dark:text-zinc-400">
            Define savings targets for vacation, devices, or properties, and
            lock liquidity inside envelopes
          </p>
        </div>

        <button
          onClick={() => setIsAddOpen(true)}
          className="flex items-center space-x-2 px-4 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl text-xs transition duration-150 shadow-md shadow-brand-500/15"
        >
          <Plus className="w-4 h-4" />
          <span>Formulate New Goal</span>
        </button>
      </div>

      {/* SAVINGS GOALS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {goals.length === 0 ? (
          <div className="col-span-full text-center py-12 text-slate-400 dark:text-zinc-500 text-sm">
            No active savings goals found. Set a goal for a new laptop, a car
            deposit, or emergency funds!
          </div>
        ) : (
          goals.map((goal) => {
            const remaining = goal.targetAmount - goal.currentAmount;
            const isCompleted = remaining <= 0;
            const completionPct =
              goal.targetAmount > 0
                ? (goal.currentAmount / goal.targetAmount) * 100
                : 0;

            // Estimated months / weeks left if they save (just simple deadline calculations)
            const daysLeft = Math.max(
              0,
              Math.ceil(
                (new Date(goal.deadline).getTime() - new Date().getTime()) /
                  (1000 * 60 * 60 * 24),
              ),
            );
            const weeksLeft = Math.ceil(daysLeft / 7);

            return (
              <motion.div
                key={goal.id}
                layout
                className="glass-card p-6 border border-slate-150 flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start">
                    <div className="flex items-center space-x-2.5">
                      <div
                        className={`p-2 rounded-xl ${isCompleted ? "bg-emerald-50 text-emerald-500 dark:bg-emerald-950/20" : "bg-brand-50 text-brand-500 dark:bg-brand-950/20"}`}
                      >
                        {isCompleted ? (
                          <CheckCircle2 className="w-5 h-5" />
                        ) : (
                          <Target className="w-5 h-5" />
                        )}
                      </div>
                      <div>
                        <h3 className="font-bold text-sm text-slate-850 dark:text-zinc-100">
                          {goal.name}
                        </h3>
                        <span className="text-[9px] uppercase tracking-wider font-semibold text-slate-400">
                          Target Envelope
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleDelete(goal.id)}
                      className="text-slate-400 hover:text-rose-500 transition p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Progress Indicator */}
                  <div className="mt-6">
                    <div className="flex justify-between items-end text-xs mb-2">
                      <span className="text-slate-400">
                        Total accumulated saved balance
                      </span>
                      <span className="font-mono font-bold text-slate-700 dark:text-zinc-300">
                        {settings.currency}
                        {goal.currentAmount.toLocaleString()} /{" "}
                        {settings.currency}
                        {goal.targetAmount.toLocaleString()}
                      </span>
                    </div>

                    <div className="w-full h-3 bg-slate-100 dark:bg-zinc-850 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${isCompleted ? "bg-emerald-500" : "bg-brand-500"}`}
                        style={{ width: `${Math.min(completionPct, 100)}%` }}
                      />
                    </div>
                  </div>

                  {/* Detailed metrics */}
                  <div className="mt-6 grid grid-cols-2 gap-4 border-t border-b border-slate-50 dark:border-zinc-850 py-4 text-xs">
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase tracking-wider mb-0.5">
                        Remaining deficit
                      </span>
                      <span className="font-mono text-sm font-bold text-slate-700 dark:text-zinc-300">
                        {isCompleted
                          ? "Completed"
                          : `${settings.currency}${remaining.toLocaleString()}`}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-slate-400 block text-[10px] uppercase tracking-wider mb-0.5">
                        Deadline
                      </span>
                      <span className="font-mono text-sm font-bold text-slate-700 dark:text-zinc-300">
                        {goal.deadline || "No Date"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Contribution area */}
                <div className="mt-6 pt-4 border-t border-slate-50 dark:border-zinc-850 flex justify-between items-center">
                  <span className="text-[10px] text-slate-400 dark:text-zinc-500 font-mono">
                    {isCompleted
                      ? "Goal fully funded!"
                      : `${weeksLeft} weeks remaining`}
                  </span>

                  {!isCompleted && (
                    <button
                      onClick={() => {
                        setSelectedGoalId(goal.id);
                        if (accounts.length > 0) {
                          setFundingAcc(accounts[0].id);
                        }
                        setIsFundOpen(true);
                      }}
                      className="text-xs font-bold text-brand-500 hover:text-brand-600 inline-flex items-center space-x-1"
                    >
                      <PiggyBank className="w-3.5 h-3.5 mr-1" />
                      <span>Fund Envelope</span>
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      {/* FORMULATE NEW GOAL MODAL */}
      <AnimatePresence>
        {isAddOpen && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 pt-40 md:pt-0">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-slate-100 dark:border-zinc-800 shadow-xl"
            >
              <div className="flex justify-between items-center mb-4 border-b border-slate-100 dark:border-zinc-800 pb-3">
                <h3 className="font-display font-bold text-base text-slate-850 dark:text-zinc-100 flex items-center space-x-2">
                  <Target className="w-5 h-5 text-brand-500" />
                  <span>Configure Saving Goal Envelope</span>
                </h3>
                <button
                  onClick={() => setIsAddOpen(false)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAddSubmit} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1">
                    Goal Label
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Tesla Model 3 Deposit, Tokyo Spring trip"
                    className="input-field"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-400 block mb-1">
                      Target Amount ({settings.currency})
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={targetAmount || ""}
                      onChange={(e) => setTargetAmount(Number(e.target.value))}
                      placeholder="0"
                      className="input-field font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-400 block mb-1">
                      Starting Saved ({settings.currency})
                    </label>
                    <input
                      type="number"
                      value={currentAmount || ""}
                      onChange={(e) => setCurrentAmount(Number(e.target.value))}
                      placeholder="0"
                      className="input-field font-mono font-bold"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1">
                    Target Deadline
                  </label>
                  <input
                    type="date"
                    required
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="input-field"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-brand-500 hover:bg-brand-600 text-white rounded-xl font-bold"
                >
                  Formulate Saving Goal
                </button>
              </form>
            </motion.div>
          </div>
        )}

        {/* FUND ENVELOPE MODAL */}
        {isFundOpen && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 md:pt-0 pt-40">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-slate-100 dark:border-zinc-800 shadow-xl"
            >
              <div className="flex justify-between items-center mb-4 border-b border-slate-100 dark:border-zinc-800/80 pb-3">
                <h3 className="font-display font-bold text-base text-slate-850 dark:text-zinc-100 flex items-center space-x-2">
                  <PiggyBank className="w-5 h-5 text-brand-500" />
                  <span>Transfer Liquidity to Goal Envelope</span>
                </h3>
                <button
                  onClick={() => setIsFundOpen(false)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleFundSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-400 block mb-1">
                      Source Account
                    </label>
                    <select
                      required
                      value={fundingAcc}
                      onChange={(e) => {
                        setFundingAcc(e.target.value);
                        setFundingSub("");
                      }}
                      className="input-field bg-white"
                    >
                      <option value="">-- Choose Account --</option>
                      {accounts.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name} ({settings.currency}
                          {a.balance})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-400 block mb-1">
                      Source Pot (Optional)
                    </label>
                    <select
                      value={fundingSub}
                      onChange={(e) => setFundingSub(e.target.value)}
                      className="input-field bg-white"
                      disabled={!fundingAcc}
                    >
                      <option value="">-- Main Account Cash --</option>
                      {accounts
                        .find((a) => a.id === fundingAcc)
                        ?.subAccounts.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name} ({settings.currency}
                            {s.balance})
                          </option>
                        ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1">
                    Contribution Amount ({settings.currency})
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={contributionAmt || ""}
                    onChange={(e) => setContributionAmt(Number(e.target.value))}
                    placeholder="e.g., 500"
                    className="input-field font-mono font-bold"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-brand-500 hover:bg-brand-600 text-white rounded-xl font-bold flex items-center justify-center space-x-2"
                >
                  <span>Authorize Savings Contribution</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
