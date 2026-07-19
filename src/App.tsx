import React, { useEffect } from "react";
import { HashRouter, Routes, Route, Navigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { Toaster } from "react-hot-toast";
import { RootState } from "./app/store";
import { hydrateAuth } from "./features/authSlice";
import { hydrateFinance } from "./features/financeSlice";

// Layout & Pages
import DashboardLayout from "./layouts/DashboardLayout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Accounts from "./pages/Accounts";
import IncomePage from "./pages/Income";
import Expenses from "./pages/Expenses";
// import Investments from './pages/Investments';
import BudgetPage from "./pages/Budget";
import GoalsPage from "./pages/Goals";
import Analytics from "./pages/Analytics";
import Transactions from "./pages/Transactions";
import SettingsPage from "./pages/Settings";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
}

export default function App() {
  const dispatch = useDispatch();
  const theme = useSelector((state: RootState) => state.finance.settings.theme);
  const isDark = theme === "dark";

  useEffect(() => {
    dispatch(hydrateAuth());
    dispatch(hydrateFinance());
  }, [dispatch]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    document.documentElement.style.colorScheme = isDark ? "dark" : "light";
    localStorage.setItem("theme", isDark ? "dark" : "light");
  }, [isDark]);

  return (
    <HashRouter>
      {/* Toast Notification Container */}
      <Toaster
        position="top-right"
        toastOptions={{
          className:
            "font-sans text-xs font-bold rounded-xl bg-white dark:bg-zinc-900 text-slate-800 dark:text-zinc-100 border border-slate-100 dark:border-zinc-800 shadow-xl",
          duration: 3500,
        }}
      />

      <Routes>
        {/* Public Login Route */}
        <Route path="/login" element={<Login />} />

        {/* Protected Authenticated Routing Hierarchy */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="accounts" element={<Accounts />} />
          <Route path="income" element={<IncomePage />} />
          <Route path="expenses" element={<Expenses />} />
          {/* <Route path="investments" element={<Investments />} /> */}
          <Route path="budget" element={<BudgetPage />} />
          <Route path="goals" element={<GoalsPage />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="transactions" element={<Transactions />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>

        {/* Catch-all Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}
