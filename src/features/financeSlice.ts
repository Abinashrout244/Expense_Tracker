import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import toast from "react-hot-toast";
import {
  Account,
  Income,
  Expense,
  Investment,
  Budget,
  Goal,
  Transaction,
  Settings,
  TransactionType,
} from "../types";

interface FinanceState {
  accounts: Account[];
  incomes: Income[];
  expenses: Expense[];
  investments: Investment[];
  budgets: Budget[];
  goals: Goal[];
  transactions: Transaction[];
  settings: Settings;
  deletedHistory: {
    transaction: Transaction;
    affectedAccount?: {
      id: string;
      subAccountId?: string;
      originalAccountBalance: number;
      originalSubAccountBalance?: number;
    };
  }[];
}

// Helper to generate IDs
const uuid = () => crypto.randomUUID();

const initialSeedState: FinanceState = {
  accounts: [
    {
      id: "acc-chase",
      name: "Chase Checking",
      balance: 4250,
      subAccounts: [
        { id: "sub-primary", name: "Primary Checking", balance: 2500 },
        { id: "sub-rent", name: "Rent Fund", balance: 1250 },
        { id: "sub-emergency", name: "Emergency Cash", balance: 500 },
      ],
    },
    {
      id: "acc-fidelity",
      name: "Fidelity Brokerage",
      balance: 12000,
      subAccounts: [
        { id: "sub-invest-cash", name: "Core Investment Cash", balance: 4000 },
        { id: "sub-savings-pocket", name: "Savings Pocket", balance: 8000 },
      ],
    },
    {
      id: "acc-cash",
      name: "Cash Wallet",
      balance: 450,
      subAccounts: [
        { id: "sub-daily", name: "Daily Expense", balance: 300 },
        { id: "sub-misc", name: "Miscellaneous", balance: 150 },
      ],
    },
  ],
  incomes: [
    {
      id: "inc-1",
      title: "Stripe Salary Deposit",
      amount: 5000,
      category: "Salary",
      date: "2026-07-01",
      accountId: "acc-chase",
      notes: "Bi-weekly paycheck",
      recurring: "Monthly",
    },
    {
      id: "inc-2",
      title: "Dividend Payout",
      amount: 150,
      category: "Investments",
      date: "2026-07-05",
      accountId: "acc-fidelity",
      notes: "Quarterly dividends",
      recurring: "One Time",
    },
  ],
  expenses: [
    {
      id: "exp-1",
      title: "Whole Foods Market",
      amount: 120,
      category: "Food",
      accountId: "acc-chase",
      subAccountId: "sub-primary",
      date: "2026-07-10",
      paymentMethod: "Debit Card",
      description: "Weekly organic groceries",
      tags: ["groceries", "food"],
      notes: "Mainly fresh greens and berries",
    },
    {
      id: "exp-2",
      title: "Equinox Fitness Club",
      amount: 220,
      category: "Health",
      accountId: "acc-chase",
      subAccountId: "sub-primary",
      date: "2026-07-03",
      paymentMethod: "Autopay",
      description: "Monthly club subscription",
      tags: ["subscription", "fitness"],
      notes: "Health & Wellness budget",
    },
    {
      id: "exp-3",
      title: "Patagonia Nano Jacket",
      amount: 180,
      category: "Shopping",
      accountId: "acc-cash",
      subAccountId: "sub-daily",
      date: "2026-07-12",
      paymentMethod: "Cash",
      description: "Warm light-weight jacket for outdoors",
      tags: ["apparel", "gear"],
      notes: "Summer camping collection",
    },
    {
      id: "exp-4",
      title: "Delta Air Lines Flight",
      amount: 350,
      category: "Travel",
      accountId: "acc-chase",
      subAccountId: "sub-primary",
      date: "2026-07-14",
      paymentMethod: "Credit Card",
      description: "Tech conference travel flight",
      tags: ["flight", "travel"],
      notes: "Reimbursable trip",
    },
  ],
  investments: [
    {
      id: "inv-1",
      name: "NVIDIA Corp (NVDA)",
      category: "Stocks",
      amountInvested: 3500,
      currentValue: 4620,
      units: 35,
      purchaseDate: "2026-02-15",
      broker: "Fidelity",
      notes: "AI Chip demand catalyst",
    },
    {
      id: "inv-2",
      name: "Vanguard S&P 500 ETF (VOO)",
      category: "Mutual Funds",
      amountInvested: 6000,
      currentValue: 6450,
      units: 13,
      purchaseDate: "2025-11-20",
      broker: "Fidelity",
      notes: "Solid baseline index tracking",
    },
    {
      id: "inv-3",
      name: "Ethereum (ETH)",
      category: "Crypto",
      amountInvested: 2500,
      currentValue: 2100,
      units: 0.8,
      purchaseDate: "2026-05-10",
      broker: "Coinbase",
      notes: "Layer 1 smart contract network gas demand",
    },
  ],
  budgets: [
    { id: "bud-1", category: "Food", limit: 600 },
    { id: "bud-2", category: "Shopping", limit: 500 },
    { id: "bud-3", category: "Travel", limit: 800 },
    { id: "bud-4", category: "Health", limit: 300 },
    { id: "bud-5", category: "Utilities", limit: 200 },
  ],
  goals: [
    {
      id: "goal-1",
      name: "Tesla Model 3 Deposit",
      targetAmount: 10000,
      currentAmount: 4000,
      deadline: "2026-12-31",
    },
    {
      id: "goal-2",
      name: "Emergency Safety Buffer",
      targetAmount: 15000,
      currentAmount: 8000,
      deadline: "2026-11-15",
    },
    {
      id: "goal-3",
      name: "Tokyo Spring Vacation",
      targetAmount: 5000,
      currentAmount: 2500,
      deadline: "2027-04-10",
    },
  ],
  transactions: [
    {
      id: "t-1",
      type: "income",
      title: "Stripe Salary Deposit",
      amount: 5000,
      category: "Salary",
      date: "2026-07-01",
      accountId: "acc-chase",
      accountName: "Chase Checking",
      notes: "Bi-weekly paycheck",
    },
    {
      id: "t-2",
      type: "expense",
      title: "Equinox Fitness Club",
      amount: 220,
      category: "Health",
      accountId: "acc-chase",
      accountName: "Chase Checking",
      subAccountId: "sub-primary",
      subAccountName: "Primary Checking",
      date: "2026-07-03",
      notes: "Monthly club subscription",
    },
    {
      id: "t-3",
      type: "income",
      title: "Dividend Payout",
      amount: 150,
      category: "Investments",
      date: "2026-07-05",
      accountId: "acc-fidelity",
      accountName: "Fidelity Brokerage",
      notes: "Quarterly dividends",
    },
    {
      id: "t-4",
      type: "expense",
      title: "Whole Foods Market",
      amount: 120,
      category: "Food",
      accountId: "acc-chase",
      accountName: "Chase Checking",
      subAccountId: "sub-primary",
      subAccountName: "Primary Checking",
      date: "2026-07-10",
      notes: "Weekly organic groceries",
    },
    {
      id: "t-5",
      type: "expense",
      title: "Patagonia Nano Jacket",
      amount: 180,
      category: "Shopping",
      accountId: "acc-cash",
      accountName: "Cash Wallet",
      subAccountId: "sub-daily",
      subAccountName: "Daily Expense",
      date: "2026-07-12",
      notes: "Warm light-weight jacket for outdoors",
    },
    {
      id: "t-6",
      type: "expense",
      title: "Delta Air Lines Flight",
      amount: 350,
      category: "Travel",
      accountId: "acc-chase",
      accountName: "Chase Checking",
      subAccountId: "sub-primary",
      subAccountName: "Primary Checking",
      date: "2026-07-14",
      notes: "Tech conference travel flight",
    },
  ],
  settings: {
    currency: "$",
    dateFormat: "YYYY-MM-DD",
    theme: "dark",
  },
  deletedHistory: [],
};

const financeSlice = createSlice({
  name: "finance",
  initialState: initialSeedState,
  reducers: {
    hydrateFinance: (state) => {
      try {
        const stored = localStorage.getItem("fintech_finance");
        if (stored) {
          const parsed = JSON.parse(stored);
          state.accounts = parsed.accounts || [];
          state.incomes = parsed.incomes || [];
          state.expenses = parsed.expenses || [];
          state.investments = parsed.investments || [];
          state.budgets = parsed.budgets || [];
          state.goals = parsed.goals || [];
          state.transactions = parsed.transactions || [];
          state.settings = parsed.settings || initialSeedState.settings;
          state.deletedHistory = parsed.deletedHistory || [];
        }
      } catch (e) {
        console.error("Error hydrating finance state", e);
      }
    },

    // Accounts Management
    addAccount: (
      state,
      action: PayloadAction<{ name: string; initialBalance?: number }>,
    ) => {
      const { name, initialBalance = 0 } = action.payload;
      const accountId = "acc-" + uuid();
      const subId = "sub-" + uuid();

      const newAccount: Account = {
        id: accountId,
        name,
        balance: initialBalance,
        subAccounts: [
          { id: subId, name: "Default Pot", balance: initialBalance },
        ],
      };

      state.accounts.push(newAccount);

      if (initialBalance > 0) {
        state.transactions.push({
          id: "t-" + uuid(),
          type: "income",
          title: `Initial funding: ${name}`,
          amount: initialBalance,
          category: "Opening Balance",
          date: new Date().toISOString().split("T")[0],
          accountId,
          accountName: name,
          subAccountId: subId,
          subAccountName: "Default Pot",
          notes: "Automatic funding entry upon account creation.",
        });
      }
      toast.success(`Account "${name}" created successfully!`);
    },

    updateAccount: (
      state,
      action: PayloadAction<{ id: string; name: string }>,
    ) => {
      const { id, name } = action.payload;
      const account = state.accounts.find((a) => a.id === id);
      if (account) {
        account.name = name;
        // Update any matching transaction account names as well
        state.transactions.forEach((t) => {
          if (t.accountId === id) t.accountName = name;
          if (t.toAccountId === id) t.toAccountName = name;
        });
        toast.success("Account renamed.");
      }
    },

    deleteAccount: (state, action: PayloadAction<string>) => {
      const id = action.payload;
      const index = state.accounts.findIndex((a) => a.id === id);
      if (index !== -1) {
        const deletedAccountName = state.accounts[index].name;
        state.accounts.splice(index, 1);

        // Clean up linked transactions, incomes, expenses
        state.transactions = state.transactions.filter(
          (t) => t.accountId !== id && t.toAccountId !== id,
        );
        state.incomes = state.incomes.filter((inc) => inc.accountId !== id);
        state.expenses = state.expenses.filter((exp) => exp.accountId !== id);

        toast.success(
          `Account "${deletedAccountName}" and associated history deleted.`,
        );
      }
    },

    // Sub-Accounts
    addSubAccount: (
      state,
      action: PayloadAction<{
        accountId: string;
        name: string;
        balance: number;
      }>,
    ) => {
      const { accountId, name, balance } = action.payload;
      const account = state.accounts.find((a) => a.id === accountId);
      if (account) {
        const subId = "sub-" + uuid();
        account.subAccounts.push({ id: subId, name, balance });
        account.balance += balance;

        if (balance > 0) {
          state.transactions.push({
            id: "t-" + uuid(),
            type: "income",
            title: `Sub-pot Funding: ${name}`,
            amount: balance,
            category: "Opening Balance",
            date: new Date().toISOString().split("T")[0],
            accountId,
            accountName: account.name,
            subAccountId: subId,
            subAccountName: name,
            notes: `Initial balance for ${name} inside ${account.name}`,
          });
        }
        toast.success(`Sub-pot "${name}" added to ${account.name}`);
      }
    },

    updateSubAccount: (
      state,
      action: PayloadAction<{
        accountId: string;
        subAccountId: string;
        name: string;
        balance?: number;
      }>,
    ) => {
      const { accountId, subAccountId, name, balance } = action.payload;
      const account = state.accounts.find((a) => a.id === accountId);
      if (account) {
        const sub = account.subAccounts.find((s) => s.id === subAccountId);
        if (sub) {
          sub.name = name;
          if (balance !== undefined) {
            const difference = balance - sub.balance;
            sub.balance = balance;
            account.balance += difference;
          }
          state.transactions.forEach((t) => {
            if (t.subAccountId === subAccountId) t.subAccountName = name;
          });
          toast.success(`Sub-pot updated.`);
        }
      }
    },

    deleteSubAccount: (
      state,
      action: PayloadAction<{ accountId: string; subAccountId: string }>,
    ) => {
      const { accountId, subAccountId } = action.payload;
      const account = state.accounts.find((a) => a.id === accountId);
      if (account) {
        const subIndex = account.subAccounts.findIndex(
          (s) => s.id === subAccountId,
        );
        if (subIndex !== -1) {
          const sub = account.subAccounts[subIndex];
          account.balance -= sub.balance; // Subtract balance from overall account
          account.subAccounts.splice(subIndex, 1);

          // Re-route transactions to default or remove
          state.transactions = state.transactions.filter(
            (t) => t.subAccountId !== subAccountId,
          );
          state.expenses = state.expenses.filter(
            (e) => e.subAccountId !== subAccountId,
          );
          toast.success(`Sub-pot "${sub.name}" removed.`);
        }
      }
    },

    // Transfers
    transferBalance: (
      state,
      action: PayloadAction<{
        fromAccountId: string;
        fromSubAccountId?: string;
        toAccountId: string;
        toSubAccountId?: string;
        amount: number;
        notes?: string;
      }>,
    ) => {
      const {
        fromAccountId,
        fromSubAccountId,
        toAccountId,
        toSubAccountId,
        amount,
        notes,
      } = action.payload;

      const sourceAcc = state.accounts.find((a) => a.id === fromAccountId);
      const destAcc = state.accounts.find((a) => a.id === toAccountId);

      if (!sourceAcc || !destAcc) {
        toast.error("Source or target account not found.");
        return;
      }

      let sourceSubName = "";
      let destSubName = "";

      // Check balances and debit source
      if (fromSubAccountId) {
        const sub = sourceAcc.subAccounts.find(
          (s) => s.id === fromSubAccountId,
        );
        if (sub) {
          if (sub.balance < amount) {
            toast.error("Insufficient sub-pot funds.");
            return;
          }
          sub.balance -= amount;
          sourceSubName = sub.name;
        }
      } else {
        if (sourceAcc.balance < amount) {
          toast.error("Insufficient account funds.");
          return;
        }
      }
      sourceAcc.balance -= amount;

      // Credit destination
      if (toSubAccountId) {
        const sub = destAcc.subAccounts.find((s) => s.id === toSubAccountId);
        if (sub) {
          sub.balance += amount;
          destSubName = sub.name;
        }
      }
      destAcc.balance += amount;

      // Register transfer transaction
      state.transactions.push({
        id: "t-" + uuid(),
        type: "transfer",
        title: `Transfer: ${sourceAcc.name} → ${destAcc.name}`,
        amount,
        category: "Transfer",
        date: new Date().toISOString().split("T")[0],
        accountId: fromAccountId,
        accountName: sourceAcc.name,
        subAccountId: fromSubAccountId,
        subAccountName: sourceSubName,
        toAccountId,
        toAccountName: destAcc.name,
        notes: notes || `Internal balance relocation of ${amount}.`,
      });

      toast.success("Funds transferred successfully!");
    },

    // Incomes
    addIncome: (state, action: PayloadAction<Omit<Income, "id">>) => {
      const id = "inc-" + uuid();
      const newIncome = { ...action.payload, id };
      state.incomes.push(newIncome);

      // Credit Account
      const account = state.accounts.find((a) => a.id === newIncome.accountId);
      let subName = "";
      if (account) {
        account.balance += newIncome.amount;
        // Credit the first subaccount as default for incoming funds if not specific
        if (account.subAccounts.length > 0) {
          account.subAccounts[0].balance += newIncome.amount;
          subName = account.subAccounts[0].name;
        }
      }

      // Add to Ledger
      state.transactions.push({
        id: "t-" + uuid(),
        type: "income",
        title: newIncome.title,
        amount: newIncome.amount,
        category: newIncome.category,
        date: newIncome.date,
        accountId: newIncome.accountId,
        accountName: account ? account.name : "Unknown Account",
        subAccountId: account?.subAccounts[0]?.id,
        subAccountName: subName,
        notes: newIncome.notes,
      });

      toast.success("Income entry added.");
    },

    editIncome: (state, action: PayloadAction<Income>) => {
      const updated = action.payload;
      const index = state.incomes.findIndex((i) => i.id === updated.id);
      if (index !== -1) {
        const old = state.incomes[index];
        state.incomes[index] = updated;

        // Revert old account credit
        const oldAcc = state.accounts.find((a) => a.id === old.accountId);
        if (oldAcc) {
          oldAcc.balance -= old.amount;
          if (oldAcc.subAccounts.length > 0) {
            oldAcc.subAccounts[0].balance -= old.amount;
          }
        }

        // Apply new account credit
        const newAcc = state.accounts.find((a) => a.id === updated.accountId);
        let newSubName = "";
        if (newAcc) {
          newAcc.balance += updated.amount;
          if (newAcc.subAccounts.length > 0) {
            newAcc.subAccounts[0].balance += updated.amount;
            newSubName = newAcc.subAccounts[0].name;
          }
        }

        // Update ledger transaction
        const ledgerT = state.transactions.find(
          (t) =>
            t.category === old.category &&
            t.amount === old.amount &&
            t.accountId === old.accountId &&
            t.date === old.date,
        );
        if (ledgerT) {
          ledgerT.title = updated.title;
          ledgerT.amount = updated.amount;
          ledgerT.category = updated.category;
          ledgerT.date = updated.date;
          ledgerT.accountId = updated.accountId;
          ledgerT.accountName = newAcc ? newAcc.name : "Unknown";
          ledgerT.subAccountId = newAcc?.subAccounts[0]?.id;
          ledgerT.subAccountName = newSubName;
          ledgerT.notes = updated.notes;
        }

        toast.success("Income entry updated.");
      }
    },

    deleteIncome: (state, action: PayloadAction<string>) => {
      const id = action.payload;
      const index = state.incomes.findIndex((i) => i.id === id);
      if (index !== -1) {
        const old = state.incomes[index];
        state.incomes.splice(index, 1);

        // Deduct balance
        const acc = state.accounts.find((a) => a.id === old.accountId);
        if (acc) {
          acc.balance -= old.amount;
          if (acc.subAccounts.length > 0) {
            acc.subAccounts[0].balance -= old.amount;
          }
        }

        // Delete from transactions
        state.transactions = state.transactions.filter(
          (t) =>
            !(
              t.type === "income" &&
              t.category === old.category &&
              t.amount === old.amount &&
              t.accountId === old.accountId
            ),
        );

        toast.success("Income record deleted.");
      }
    },

    // Expenses
    addExpense: (state, action: PayloadAction<Omit<Expense, "id">>) => {
      const id = "exp-" + uuid();
      const newExpense = { ...action.payload, id };
      state.expenses.push(newExpense);

      // Debit Account and Sub-Account
      const account = state.accounts.find((a) => a.id === newExpense.accountId);
      let subName = "";
      if (account) {
        account.balance -= newExpense.amount;
        if (newExpense.subAccountId) {
          const sub = account.subAccounts.find(
            (s) => s.id === newExpense.subAccountId,
          );
          if (sub) {
            sub.balance -= newExpense.amount;
            subName = sub.name;
          }
        }
      }

      // Add to Ledger
      state.transactions.push({
        id: "t-" + uuid(),
        type: "expense",
        title: newExpense.title,
        amount: newExpense.amount,
        category: newExpense.category,
        date: newExpense.date,
        accountId: newExpense.accountId,
        accountName: account ? account.name : "Unknown Account",
        subAccountId: newExpense.subAccountId,
        subAccountName: subName,
        notes: newExpense.notes,
      });

      // Quick budget warning alert if they exceed
      const budget = state.budgets.find(
        (b) => b.category.toLowerCase() === newExpense.category.toLowerCase(),
      );
      if (budget) {
        // Calculate category spent
        const currentCategorySpent = state.transactions
          .filter(
            (t) =>
              t.type === "expense" &&
              t.category.toLowerCase() === budget.category.toLowerCase(),
          )
          .reduce((sum, item) => sum + item.amount, 0);
        if (currentCategorySpent > budget.limit) {
          toast(
            `Budget for ${budget.category} exceeded! Limit: ${budget.limit}, Spent: ${currentCategorySpent}`,
            {
              icon: "⚠️",
              style: { background: "#f59e0b", color: "#fff" },
            },
          );
        }
      }

      toast.success("Expense entry logged.");
    },

    editExpense: (state, action: PayloadAction<Expense>) => {
      const updated = action.payload;
      const index = state.expenses.findIndex((e) => e.id === updated.id);
      if (index !== -1) {
        const old = state.expenses[index];
        state.expenses[index] = updated;

        // Revert old debit
        const oldAcc = state.accounts.find((a) => a.id === old.accountId);
        if (oldAcc) {
          oldAcc.balance += old.amount;
          if (old.subAccountId) {
            const oldSub = oldAcc.subAccounts.find(
              (s) => s.id === old.subAccountId,
            );
            if (oldSub) oldSub.balance += old.amount;
          }
        }

        // Apply new debit
        const newAcc = state.accounts.find((a) => a.id === updated.accountId);
        let newSubName = "";
        if (newAcc) {
          newAcc.balance -= updated.amount;
          if (updated.subAccountId) {
            const newSub = newAcc.subAccounts.find(
              (s) => s.id === updated.subAccountId,
            );
            if (newSub) {
              newSub.balance -= updated.amount;
              newSubName = newSub.name;
            }
          }
        }

        // Update transaction ledger
        const ledgerT = state.transactions.find(
          (t) =>
            t.category === old.category &&
            t.amount === old.amount &&
            t.accountId === old.accountId &&
            t.date === old.date,
        );
        if (ledgerT) {
          ledgerT.title = updated.title;
          ledgerT.amount = updated.amount;
          ledgerT.category = updated.category;
          ledgerT.date = updated.date;
          ledgerT.accountId = updated.accountId;
          ledgerT.accountName = newAcc ? newAcc.name : "Unknown";
          ledgerT.subAccountId = updated.subAccountId;
          ledgerT.subAccountName = newSubName;
          ledgerT.notes = updated.notes;
        }

        toast.success("Expense entry updated.");
      }
    },

    deleteExpense: (state, action: PayloadAction<string>) => {
      const id = action.payload;
      const index = state.expenses.findIndex((e) => e.id === id);
      if (index !== -1) {
        const old = state.expenses[index];
        state.expenses.splice(index, 1);

        // Refund Balance
        const acc = state.accounts.find((a) => a.id === old.accountId);
        if (acc) {
          acc.balance += old.amount;
          if (old.subAccountId) {
            const sub = acc.subAccounts.find((s) => s.id === old.subAccountId);
            if (sub) sub.balance += old.amount;
          }
        }

        // Delete from ledger
        state.transactions = state.transactions.filter(
          (t) =>
            !(
              t.type === "expense" &&
              t.category === old.category &&
              t.amount === old.amount &&
              t.accountId === old.accountId
            ),
        );

        toast.success("Expense entry deleted.");
      }
    },

    // Investments
    addInvestment: (state, action: PayloadAction<Omit<Investment, "id">>) => {
      const id = "inv-" + uuid();
      const newInv = { ...action.payload, id };
      state.investments.push(newInv);

      // Debit Core investment cash as default if funded from an account
      // Let's look for Fidelity broker account as preference, otherwise first account
      const fundingAcc =
        state.accounts.find(
          (a) =>
            a.name.toLowerCase().includes("fidelity") ||
            a.name.toLowerCase().includes("brokerage"),
        ) || state.accounts[0];
      if (fundingAcc) {
        fundingAcc.balance -= newInv.amountInvested;
        let subName = "";
        if (fundingAcc.subAccounts.length > 0) {
          // Find an investment cash pot or first pot
          const subPot =
            fundingAcc.subAccounts.find(
              (s) =>
                s.name.toLowerCase().includes("invest") ||
                s.name.toLowerCase().includes("cash"),
            ) || fundingAcc.subAccounts[0];
          subPot.balance -= newInv.amountInvested;
          subName = subPot.name;
        }

        // Add to transactions
        state.transactions.push({
          id: "t-" + uuid(),
          type: "investment",
          title: `Invested in ${newInv.name}`,
          amount: newInv.amountInvested,
          category: "Investments",
          date: newInv.purchaseDate,
          accountId: fundingAcc.id,
          accountName: fundingAcc.name,
          subAccountId: fundingAcc.subAccounts[0]?.id,
          subAccountName: subName,
          notes: `Purchased ${newInv.units} units of ${newInv.name}.`,
        });
      }

      toast.success(`Investment in "${newInv.name}" registered!`);
    },

    editInvestment: (state, action: PayloadAction<Investment>) => {
      const updated = action.payload;
      const index = state.investments.findIndex((i) => i.id === updated.id);
      if (index !== -1) {
        state.investments[index] = updated;
        toast.success("Investment updated.");
      }
    },

    deleteInvestment: (state, action: PayloadAction<string>) => {
      const id = action.payload;
      const index = state.investments.findIndex((i) => i.id === id);
      if (index !== -1) {
        const deletedName = state.investments[index].name;
        state.investments.splice(index, 1);
        toast.success(`Investment "${deletedName}" removed from tracker.`);
      }
    },

    // Budgets
    setBudget: (
      state,
      action: PayloadAction<{ category: string; limit: number }>,
    ) => {
      const { category, limit } = action.payload;
      const existing = state.budgets.find(
        (b) => b.category.toLowerCase() === category.toLowerCase(),
      );
      if (existing) {
        existing.limit = limit;
        toast.success(`Budget updated for ${category}.`);
      } else {
        state.budgets.push({ id: "bud-" + uuid(), category, limit });
        toast.success(`Budget created for ${category}.`);
      }
    },

    deleteBudget: (state, action: PayloadAction<string>) => {
      const id = action.payload;
      const index = state.budgets.findIndex((b) => b.id === id);
      if (index !== -1) {
        const category = state.budgets[index].category;
        state.budgets.splice(index, 1);
        toast.success(`Budget for "${category}" removed.`);
      }
    },

    // Goals Management
    addGoal: (state, action: PayloadAction<Omit<Goal, "id">>) => {
      state.goals.push({ ...action.payload, id: "goal-" + uuid() });
      toast.success("Saving goal added.");
    },

    updateGoal: (state, action: PayloadAction<Goal>) => {
      const updated = action.payload;
      const index = state.goals.findIndex((g) => g.id === updated.id);
      if (index !== -1) {
        state.goals[index] = updated;
        toast.success("Goal updated.");
      }
    },

    deleteGoal: (state, action: PayloadAction<string>) => {
      const id = action.payload;
      const index = state.goals.findIndex((g) => g.id === id);
      if (index !== -1) {
        const goalName = state.goals[index].name;
        state.goals.splice(index, 1);
        toast.success(`Saving goal "${goalName}" removed.`);
      }
    },

    contributeToGoal: (
      state,
      action: PayloadAction<{
        goalId: string;
        accountId: string;
        subAccountId?: string;
        amount: number;
      }>,
    ) => {
      const { goalId, accountId, subAccountId, amount } = action.payload;
      const goal = state.goals.find((g) => g.id === goalId);
      const acc = state.accounts.find((a) => a.id === accountId);

      if (!goal || !acc) {
        toast.error("Goal or account not found.");
        return;
      }

      let subName = "";
      if (subAccountId) {
        const sub = acc.subAccounts.find((s) => s.id === subAccountId);
        if (sub) {
          if (sub.balance < amount) {
            toast.error("Insufficient sub-pot funds.");
            return;
          }
          sub.balance -= amount;
          subName = sub.name;
        }
      } else {
        if (acc.balance < amount) {
          toast.error("Insufficient account funds.");
          return;
        }
      }

      acc.balance -= amount;
      goal.currentAmount += amount;

      // Add as goal investment / transfer log
      state.transactions.push({
        id: "t-" + uuid(),
        type: "expense",
        title: `Goal Transfer: → ${goal.name}`,
        amount,
        category: "Savings",
        date: new Date().toISOString().split("T")[0],
        accountId,
        accountName: acc.name,
        subAccountId,
        subAccountName: subName,
        notes: `Savings goal contribution towards "${goal.name}".`,
      });

      toast.success(
        `Contributed ${state.settings.currency}${amount} to ${goal.name}!`,
      );
    },

    // Direct Transactions Operations (Delete / Undo / Edit)
    deleteTransaction: (state, action: PayloadAction<string>) => {
      const id = action.payload;
      const index = state.transactions.findIndex((t) => t.id === id);
      if (index !== -1) {
        const t = state.transactions[index];
        state.transactions.splice(index, 1);

        // Store in delete history for undo operations
        let affectedAccount;

        // Perform balance adjustments
        if (t.type === "income") {
          const acc = state.accounts.find((a) => a.id === t.accountId);
          if (acc) {
            affectedAccount = {
              id: t.accountId,
              subAccountId: t.subAccountId,
              originalAccountBalance: acc.balance,
              originalSubAccountBalance: t.subAccountId
                ? acc.subAccounts.find((s) => s.id === t.subAccountId)?.balance
                : undefined,
            };

            acc.balance -= t.amount;
            if (t.subAccountId) {
              const sub = acc.subAccounts.find((s) => s.id === t.subAccountId);
              if (sub) sub.balance -= t.amount;
            }
          }
          // Remove from incomes if exists
          state.incomes = state.incomes.filter(
            (i) =>
              !(
                i.accountId === t.accountId &&
                i.amount === t.amount &&
                i.category === t.category
              ),
          );
        } else if (t.type === "expense") {
          const acc = state.accounts.find((a) => a.id === t.accountId);
          if (acc) {
            affectedAccount = {
              id: t.accountId,
              subAccountId: t.subAccountId,
              originalAccountBalance: acc.balance,
              originalSubAccountBalance: t.subAccountId
                ? acc.subAccounts.find((s) => s.id === t.subAccountId)?.balance
                : undefined,
            };

            acc.balance += t.amount;
            if (t.subAccountId) {
              const sub = acc.subAccounts.find((s) => s.id === t.subAccountId);
              if (sub) sub.balance += t.amount;
            }
          }
          // Remove from expenses if exists
          state.expenses = state.expenses.filter(
            (e) =>
              !(
                e.accountId === t.accountId &&
                e.amount === t.amount &&
                e.category === t.category
              ),
          );
        } else if (t.type === "transfer") {
          const fromAcc = state.accounts.find((a) => a.id === t.accountId);
          const toAcc = state.accounts.find((a) => a.id === t.toAccountId);
          if (fromAcc) {
            fromAcc.balance += t.amount;
            if (t.subAccountId) {
              const sub = fromAcc.subAccounts.find(
                (s) => s.id === t.subAccountId,
              );
              if (sub) sub.balance += t.amount;
            }
          }
          if (toAcc) {
            toAcc.balance -= t.amount;
            if (t.toAccountId) {
              // Deduct from first subaccount or corresponding subaccount
              if (toAcc.subAccounts.length > 0)
                toAcc.subAccounts[0].balance -= t.amount;
            }
          }
        }

        state.deletedHistory.push({
          transaction: t,
          affectedAccount,
        });

        toast.success("Transaction deleted.", {
          duration: 4000,
          style: { background: "#262626", color: "#fff" },
        });
      }
    },

    undoDeleteTransaction: (state) => {
      const lastDeleted = state.deletedHistory.pop();
      if (!lastDeleted) {
        toast.error("No deleted transactions to undo.");
        return;
      }

      const t = lastDeleted.transaction;
      state.transactions.unshift(t);

      // Restore financial impact
      if (t.type === "income") {
        const acc = state.accounts.find((a) => a.id === t.accountId);
        if (acc) {
          acc.balance += t.amount;
          if (t.subAccountId) {
            const sub = acc.subAccounts.find((s) => s.id === t.subAccountId);
            if (sub) sub.balance += t.amount;
          }
        }
        // Restore income list item
        state.incomes.push({
          id: "inc-" + uuid(),
          title: t.title,
          amount: t.amount,
          category: t.category,
          date: t.date,
          accountId: t.accountId,
          notes: t.notes || "",
          recurring: "One Time",
        });
      } else if (t.type === "expense") {
        const acc = state.accounts.find((a) => a.id === t.accountId);
        if (acc) {
          acc.balance -= t.amount;
          if (t.subAccountId) {
            const sub = acc.subAccounts.find((s) => s.id === t.subAccountId);
            if (sub) sub.balance -= t.amount;
          }
        }
        // Restore expense list item
        state.expenses.push({
          id: "exp-" + uuid(),
          title: t.title,
          amount: t.amount,
          category: t.category,
          accountId: t.accountId,
          subAccountId: t.subAccountId,
          date: t.date,
          paymentMethod: "Debit Card",
          description: t.notes || "",
          tags: [],
          notes: t.notes || "",
        });
      } else if (t.type === "transfer") {
        const fromAcc = state.accounts.find((a) => a.id === t.accountId);
        const toAcc = state.accounts.find((a) => a.id === t.toAccountId);
        if (fromAcc) {
          fromAcc.balance -= t.amount;
          if (t.subAccountId) {
            const sub = fromAcc.subAccounts.find(
              (s) => s.id === t.subAccountId,
            );
            if (sub) sub.balance -= t.amount;
          }
        }
        if (toAcc) {
          toAcc.balance += t.amount;
          if (toAcc.subAccounts.length > 0)
            toAcc.subAccounts[0].balance += t.amount;
        }
      }

      toast.success(`Restored "${t.title}" transaction and balance.`);
    },

    // Settings
    updateSettings: (state, action: PayloadAction<Partial<Settings>>) => {
      state.settings = { ...state.settings, ...action.payload };
      // Persist finance state immediately so settings (currency, theme, etc.) survive reloads
      try {
        localStorage.setItem("fintech_finance", JSON.stringify(state));
      } catch (e) {
        console.error("Failed to persist finance settings", e);
      }
      toast.success("Settings updated successfully!");
    },

    // Backup & Restore Entire App State
    restoreState: (state, action: PayloadAction<string>) => {
      try {
        const parsed = JSON.parse(action.payload);
        if (parsed.accounts && parsed.transactions) {
          state.accounts = parsed.accounts;
          state.incomes = parsed.incomes || [];
          state.expenses = parsed.expenses || [];
          state.investments = parsed.investments || [];
          state.budgets = parsed.budgets || [];
          state.goals = parsed.goals || [];
          state.transactions = parsed.transactions || [];
          state.settings = parsed.settings || state.settings;
          toast.success("Financial data restored successfully!");
        } else {
          toast.error("Invalid backup format. Missing core fields.");
        }
      } catch (e) {
        toast.error("Failed to parse financial data.");
      }
    },

    resetState: (state) => {
      state.accounts = initialSeedState.accounts;
      state.incomes = initialSeedState.incomes;
      state.expenses = initialSeedState.expenses;
      state.investments = initialSeedState.investments;
      state.budgets = initialSeedState.budgets;
      state.goals = initialSeedState.goals;
      state.transactions = initialSeedState.transactions;
      state.settings = initialSeedState.settings;
      state.deletedHistory = [];
      toast.success("All data reset to high-fidelity demo values.");
    },
  },
});

export const {
  hydrateFinance,
  addAccount,
  updateAccount,
  deleteAccount,
  addSubAccount,
  updateSubAccount,
  deleteSubAccount,
  transferBalance,
  addIncome,
  editIncome,
  deleteIncome,
  addExpense,
  editExpense,
  deleteExpense,
  addInvestment,
  editInvestment,
  deleteInvestment,
  setBudget,
  deleteBudget,
  addGoal,
  updateGoal,
  deleteGoal,
  contributeToGoal,
  deleteTransaction,
  undoDeleteTransaction,
  updateSettings,
  restoreState,
  resetState,
} = financeSlice.actions;

export default financeSlice.reducer;
