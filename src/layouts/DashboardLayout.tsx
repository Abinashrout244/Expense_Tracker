import React, { useState, useEffect } from "react";
import { Outlet, NavLink, useNavigate, useLocation } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { motion, AnimatePresence } from "motion/react";
import {
  LayoutDashboard,
  CreditCard,
  TrendingUp,
  TrendingDown,
  Briefcase,
  PieChart,
  Target,
  History,
  Sliders,
  Sun,
  Moon,
  LogOut,
  Menu,
  X,
  Search,
  DollarSign,
  Bell,
  Scale,
} from "lucide-react";
import { RootState } from "../app/store";
import { logout } from "../features/authSlice";
import { hydrateFinance, updateSettings } from "../features/financeSlice";
import { hydrateAuth } from "../features/authSlice";

export default function DashboardLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.auth.user);
  const settings = useSelector((state: RootState) => state.finance.settings);
  const accounts = useSelector((state: RootState) => state.finance.accounts);
  const transactions = useSelector(
    (state: RootState) => state.finance.transactions,
  );
  const investments = useSelector(
    (state: RootState) => state.finance.investments,
  );

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearchResults, setShowSearchResults] = useState(false);
  const isDark = settings.theme === "dark";

  // Place this inside your component, right above the return statement
  // Place this inside your component, right above the return statement
  const [indianTime, setIndianTime] = useState("");

  React.useEffect(() => {
    const clockTicker = setInterval(() => {
      const now = new Date();

      // Format the hours, minutes, and seconds cleanly for the Asia/Kolkata timezone
      const baseTime = now.toLocaleTimeString("en-IN", {
        timeZone: "Asia/Kolkata",
        hour12: false,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });

      // Pad milliseconds out to 3 digits explicitly
      const ms = String(now.getMilliseconds()).padStart(3, "0");

      setIndianTime(`${baseTime}.${ms}`);
    }, 16); // High-precision cycle rate (60 updates per second)

    return () => clearInterval(clockTicker);
  }, []);

  // Initialize Auth & Finance on boot
  useEffect(() => {
    dispatch(hydrateAuth());
    dispatch(hydrateFinance());
  }, [dispatch]);

  const toggleTheme = () => {
    dispatch(updateSettings({ theme: isDark ? "light" : "dark" }));
  };

  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);

  const navItems = [
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "Accounts", path: "/accounts", icon: CreditCard },
    { name: "Income", path: "/income", icon: TrendingUp },
    { name: "Expenses", path: "/expenses", icon: TrendingDown },
    { name: "Budget", path: "/budget", icon: Scale },
    { name: "Saving Goals", path: "/goals", icon: Target },
    { name: "Analytics", path: "/analytics", icon: PieChart },
    { name: "Transactions", path: "/transactions", icon: History },
    { name: "Settings", path: "/settings", icon: Sliders },
  ];

  // Search logic
  const filteredSearch =
    searchQuery.trim() === ""
      ? []
      : [
          ...transactions
            .filter(
              (t) =>
                t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                t.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (t.notes &&
                  t.notes.toLowerCase().includes(searchQuery.toLowerCase())),
            )
            .map((t) => ({
              ...t,
              searchType: "Transaction",
              url: "/transactions",
            })),
          ...investments
            .filter(
              (i) =>
                i.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                i.broker.toLowerCase().includes(searchQuery.toLowerCase()),
            )
            .map((i) => ({
              id: i.id,
              title: i.name,
              amount: i.amountInvested,
              category: i.category,
              date: i.purchaseDate,
              searchType: "Investment",
              url: "/investments",
              type: "expense",
            })),
          ...accounts
            .filter((a) =>
              a.name.toLowerCase().includes(searchQuery.toLowerCase()),
            )
            .map((a) => ({
              id: a.id,
              title: a.name,
              amount: a.balance,
              category: "Account",
              date: "",
              searchType: "Account",
              url: "/accounts",
              type: "income",
            })),
        ].slice(0, 5);

  const handleSearchItemClick = (url: string) => {
    setSearchQuery("");
    setShowSearchResults(false);
    navigate(url);
  };

  return (
    <div className="relative flex h-screen w-screen overflow-hidden bg-slate-50 text-slate-900 transition-colors duration-200 dark:bg-dark-bg dark:text-zinc-100">
      {/* IMMERSIVE AMBIENT BACKGROUND BLURS */}
      <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] rounded-full bg-[#6366f1]/5 dark:bg-[#6366f1]/15 blur-[120px] pointer-events-none z-0" />
      <div className="absolute bottom-[-100px] right-[-100px] w-[500px] h-[500px] rounded-full bg-[#06b6d4]/5 dark:bg-[#06b6d4]/15 blur-[120px] pointer-events-none z-0" />

      {/* SIDEBAR - DESKTOP */}
      <motion.aside
        animate={{ width: isSidebarOpen ? "260px" : "80px" }}
        className="hidden md:flex flex-col h-full bg-white border-r border-slate-200/80 transition-all duration-300 relative z-20 shadow-sm dark:bg-[#060b19] dark:border-dark-border"
      >
        {/* Logo Section */}
        <div className="h-20 flex items-center px-6 border-b border-slate-200/80 dark:border-dark-border justify-between">
          <div className="flex items-center space-x-3 overflow-hidden">
            <div className="p-2.5 bg-brand-50 rounded-xl text-brand-500 shadow-sm shrink-0 dark:bg-brand-900/20 dark:text-brand-400">
              <Scale className="w-5 h-5" />
            </div>
            <AnimatePresence>
              {isSidebarOpen && (
                <motion.span
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  className="font-display font-semibold text-lg tracking-tight text-slate-900 dark:text-zinc-100"
                >
                  VaultTracker
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:bg-white/5 transition"
          >
            <Menu className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1 scrollbar-hide relative z-10">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              location.pathname === item.path ||
              (item.path !== "/" && location.pathname.startsWith(item.path));
            return (
              <NavLink
                key={item.name}
                to={item.path}
                className={`flex items-center rounded-xl px-4 py-3 transition-all duration-200 group ${
                  isActive
                    ? "bg-brand-500 text-white shadow-md shadow-brand-500/10"
                    : "text-slate-600 hover:text-brand-600 hover:bg-slate-50 dark:text-zinc-400 dark:hover:text-brand-400 dark:hover:bg-white/5"
                }`}
              >
                <Icon
                  className={`w-5 h-5 shrink-0 transition-colors ${
                    isActive
                      ? "text-white"
                      : "text-slate-400 group-hover:text-brand-600 dark:text-zinc-400"
                  }`}
                />
                {isSidebarOpen && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="ml-3.5 font-medium text-[14px]"
                  >
                    {item.name}
                  </motion.span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom User Area */}
        <div className="p-4 border-t border-slate-200/80 dark:border-dark-border">
          <button
            onClick={() => dispatch(logout())}
            className={`flex items-center w-full rounded-xl p-3 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all duration-200 group ${
              !isSidebarOpen ? "justify-center" : ""
            }`}
          >
            <LogOut className="w-5 h-5 shrink-0" />
            {isSidebarOpen && (
              <span className="ml-3.5 font-semibold text-[14px]">Logout</span>
            )}
          </button>
        </div>
      </motion.aside>

      {/* MOBILE HEADER/NAV DRAWER */}
      <div className="md:hidden">
        {/* Sticky Top Header Panel Bar */}
        <div className="h-16 bg-white/95 dark:bg-[#060b19]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-zinc-800/80 flex items-center justify-between px-4 w-full fixed top-0 left-0 z-40 shadow-sm transition-colors">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-gradient-to-br from-brand-500 to-brand-600 rounded-xl text-white shadow-sm shadow-brand-500/20 flex items-center justify-center flex-shrink-0">
              <Scale className="w-4 h-4" />
            </div>
            <span className="font-display font-black text-base tracking-tight bg-gradient-to-r from-brand-600 to-emerald-500 dark:from-brand-400 dark:to-emerald-400 bg-clip-text text-transparent">
              VaultTracker
            </span>
          </div>

          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-zinc-800/60 text-slate-500 dark:text-zinc-400 active:scale-95 transition flex-shrink-0"
            aria-label="Toggle Navigation Menu"
          >
            {isMobileMenuOpen ? (
              <X className="w-5 h-5 transition-transform duration-200 rotate-90" />
            ) : (
              <Menu className="w-5 h-5 transition-transform duration-200" />
            )}
          </button>
        </div>

        {/* Dropdown Expandable Navigation Panel */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="fixed top-16 left-0 w-full bg-white/95 dark:bg-[#060b19]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-zinc-800/80 z-30 overflow-y-auto max-h-[calc(100vh-4rem)] p-4 shadow-xl flex flex-col gap-1.5 origin-top [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
            >
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive =
                  location.pathname === item.path ||
                  (item.path !== "/" &&
                    location.pathname.startsWith(item.path));
                return (
                  <NavLink
                    key={item.name}
                    to={item.path}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center rounded-xl p-3 transition-all duration-150 border ${
                      isActive
                        ? "bg-brand-500/5 border-brand-500/20 text-brand-600 dark:text-brand-400 font-bold dark:bg-brand-500/10"
                        : "text-slate-600 border-transparent hover:bg-slate-50 dark:text-zinc-400 dark:hover:bg-zinc-800/40 font-medium"
                    }`}
                  >
                    <div
                      className={`p-1.5 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        isActive
                          ? "bg-brand-500/10 text-brand-600 dark:text-brand-400"
                          : "text-slate-400 dark:text-zinc-500"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="ml-3 text-sm tracking-tight">
                      {item.name}
                    </span>
                  </NavLink>
                );
              })}

              <hr className="border-slate-100 dark:border-zinc-800/80 my-2" />

              {/* Logout Trigger Action */}
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  dispatch(logout());
                }}
                className="flex items-center w-full rounded-xl p-3 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 border border-transparent hover:border-rose-100 dark:hover:border-rose-900/20 transition duration-150"
              >
                <div className="p-1.5 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center flex-shrink-0">
                  <LogOut className="w-4 h-4" />
                </div>
                <span className="ml-3 font-bold text-sm tracking-tight">
                  Logout
                </span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col h-full overflow-hidden pt-16 md:pt-0 relative z-10">
        {/* NAVBAR CONTROL TIER */}
        <header className="sticky top-0 h-20 bg-white/95 border-b border-slate-200 dark:bg-[#060b19]/95 dark:border-zinc-800/80 px-4 md:px-8 flex items-center justify-between shrink-0 relative z-20 shadow-sm backdrop-blur-md transition-colors">
          {/* Global Search Bar Engine */}
          <div className="relative max-w-xl w-full mr-2 sm:mr-4">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <Search className="w-4 h-4 text-slate-400 dark:text-zinc-500" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSearchResults(e.target.value.trim() !== "");
                }}
                onFocus={() => {
                  if (searchQuery.trim() !== "") setShowSearchResults(true);
                }}
                placeholder="Search ledger, pot..."
                className="w-full pl-10 pr-9 py-2 bg-slate-50 dark:bg-zinc-950/40 border border-slate-200 dark:border-zinc-800 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition text-slate-800 dark:text-zinc-100 placeholder-slate-400 dark:placeholder-zinc-500 shadow-inner"
              />
              {searchQuery && (
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setShowSearchResults(false);
                  }}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 dark:text-zinc-500 dark:hover:text-zinc-300 transition"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Instant Search Dropdown Panel */}
            <AnimatePresence>
              {showSearchResults && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setShowSearchResults(false)}
                  />
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    className="absolute top-12 left-0 w-[calc(100vw-2rem)] sm:w-full bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl shadow-xl z-50 p-1.5 max-h-[320px] overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
                  >
                    <div className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 px-3 py-2 uppercase tracking-widest border-b border-slate-100 dark:border-zinc-800/60 mb-1">
                      Instant Search Results ({filteredSearch.length})
                    </div>
                    {filteredSearch.length === 0 ? (
                      <div className="text-xs font-semibold text-slate-500 dark:text-zinc-400 px-3 py-5 text-center">
                        No matches found for "{searchQuery}"
                      </div>
                    ) : (
                      filteredSearch.map((item, index) => (
                        <button
                          key={index}
                          onClick={() => handleSearchItemClick(item.url)}
                          className="w-full text-left flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-950/40 transition gap-2"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="font-bold text-xs sm:text-sm text-slate-800 dark:text-zinc-200 truncate">
                              {item.title}
                            </div>
                            <div className="text-[10px] text-slate-400 dark:text-zinc-500 font-semibold tracking-wide uppercase mt-0.5 truncate">
                              {item.searchType} • {item.category}{" "}
                              {item.date && `• ${item.date}`}
                            </div>
                          </div>
                          <div
                            className={`font-mono text-xs font-extrabold flex-shrink-0 tracking-tight ${
                              item.type === "expense" ||
                              item.searchType === "Investment"
                                ? "text-rose-500"
                                : "text-emerald-500"
                            }`}
                          >
                            {item.type === "expense" ? "-" : "+"}
                            {settings.currency}
                            {item.amount.toLocaleString()}
                          </div>
                        </button>
                      ))
                    )}
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>

          {/* Right Header System Controls */}
          <div className="flex items-center gap-3 shrink-0">
            {/* Real-time Total Wealth Metrics */}
            <div className="hidden sm:flex flex-col text-right mr-1">
              <span className="text-[9px] text-slate-400 dark:text-zinc-500 uppercase font-bold tracking-widest">
                Total Wealth
              </span>
              <span className="font-mono font-extrabold text-sm text-slate-800 dark:text-zinc-100 tracking-tight">
                {settings.currency}
                {totalBalance.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </span>
            </div>

            {/* Notifications Alert Bell Trigger */}
            <div className="relative p-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 hover:bg-slate-50 dark:hover:bg-zinc-800/60 cursor-pointer transition text-slate-500 dark:text-zinc-400 active:scale-95 flex-shrink-0 shadow-sm">
              <Bell className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
              <span className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-brand-500 animate-ping" />
              <span className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-brand-500" />
            </div>

            {/* User Identity Segment */}
            {/* User Identity Segment */}
            <div className="flex items-center gap-2.5 border-l border-slate-200 dark:border-zinc-800/80 pl-2.5 flex-shrink-0">
              {/* Left Part: Avatar & Mobile Time Column Stack */}
              <div className="flex flex-col items-center sm:items-end gap-1 flex-shrink-0">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400 flex items-center justify-center font-black text-sm shadow-sm flex-shrink-0 border border-brand-500/10">
                  {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
                </div>

                {/* Micro Time Component: Visible on Mobile Only (< 1024px) */}
                <span className="lg:hidden text-[9px] text-brand-500 dark:text-brand-400 font-extrabold font-mono tracking-tighter whitespace-nowrap mt-0.5">
                  {indianTime.split(".")[0]}{" "}
                  {/* Drops the milliseconds on tiny mobile rows to prevent text clipping */}
                </span>
              </div>

              {/* Right Part: Desktop Info Meta Display (Visible >= 1024px Layouts) */}
              <div className="hidden lg:flex flex-col text-left min-w-0">
                <span className="font-bold text-xs sm:text-sm text-slate-800 dark:text-zinc-200 truncate max-w-[120px]">
                  {user?.name || "Authorized User"}
                </span>

                {/* High-Precision Desktop Millisecond View Node */}
                <span className="text-[10px] text-brand-500 dark:text-brand-400 font-extrabold tracking-wide uppercase mt-0.5 font-mono flex items-center gap-1 whitespace-nowrap min-w-[110px]">
                  <span className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse flex-shrink-0" />
                  <span>IST • {indianTime}</span>
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* CONTAINER INTERFACE PAGE VIEWS */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden relative z-10 bg-slate-50/40 dark:bg-zinc-950/10">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
