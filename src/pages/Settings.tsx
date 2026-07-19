import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  Settings as SettingsIcon,
  User,
  Coins,
  Download,
  Upload,
  RefreshCw,
  AlertOctagon,
  Eye,
  EyeOff,
  Check,
  Globe,
  Trash2,
} from "lucide-react";
import { RootState } from "../app/store";
import { updateProfile, deleteAccountState } from "../features/authSlice";
import {
  updateSettings,
  restoreState,
  resetState,
} from "../features/financeSlice";

export default function SettingsPage() {
  const dispatch = useDispatch();
  const authUser = useSelector((state: RootState) => state.auth.user);
  const {
    settings,
    accounts,
    incomes,
    expenses,
    investments,
    budgets,
    goals,
    transactions,
  } = useSelector((state: RootState) => state.finance);

  // Profile Fields
  const [profileName, setProfileName] = useState(authUser?.name || "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Form Submits
  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileName.trim()) return;
    dispatch(
      updateProfile({ name: profileName, password: password || undefined }),
    );
    setPassword("");
  };

  const handleCurrencyChange = (curr: string) => {
    dispatch(updateSettings({ currency: curr }));
  };

  const handleThemeChange = (theme: "light" | "dark") => {
    dispatch(updateSettings({ theme }));
  };

  // Full System Export
  const handleExportBackup = () => {
    const fullData = {
      accounts,
      incomes,
      expenses,
      investments,
      budgets,
      goals,
      transactions,
      settings,
    };

    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(fullData, null, 2),
    )}`;
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", jsonString);
    downloadAnchor.setAttribute(
      "download",
      `Apex_Finance_Backup_${new Date().toISOString().split("T")[0]}.json`,
    );
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // System Import
  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result;
        if (typeof result === "string") {
          dispatch(restoreState(result));
        }
      };
      reader.readAsText(file);
    }
  };

  const handleResetData = () => {
    if (
      window.confirm(
        "WARNING: This will reset all current financial records back to high-fidelity demo values. Continue?",
      )
    ) {
      dispatch(resetState());
    }
  };

  const handleDeleteProfile = () => {
    if (
      window.confirm(
        "CRITICAL WARNING: This will completely destroy your profile, credentials, and all recorded financial entries. This action cannot be undone. Execute purge?",
      )
    ) {
      dispatch(deleteAccountState());
    }
  };

  return (
    <div className="space-y-8 font-sans select-none max-w-4xl mx-auto">
      {/* HEADER SECTION */}
      <div>
        <h2 className="font-display font-extrabold text-2xl tracking-tight text-slate-800 dark:text-zinc-100">
          Global System Settings
        </h2>
        <p className="text-sm text-slate-500 dark:text-zinc-400">
          Configure visual currency layouts, profile access keys, or export
          local database archives
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* SIDE BAR BUTTON NAVIGATION (Purely aesthetic grouping cards) */}
        <div className="md:col-span-1 space-y-3 ">
          <div className="glass-card p-4 space-y-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
              Configurations
            </span>
            <div className="flex items-center space-x-2 px-3 py-2 bg-brand-500/10 dark:bg-brand-500/5 text-brand-500 rounded-lg text-xs font-bold">
              <User className="w-4 h-4" />
              <span>Personal Profile</span>
            </div>
            <div className="flex items-center space-x-2 px-3 py-2 hover:bg-slate-50 dark:hover:bg-zinc-800/20 text-slate-500 dark:text-zinc-400 rounded-lg text-xs font-semibold">
              <Coins className="w-4 h-4" />
              <span>Local Standards</span>
            </div>
            <div className="flex items-center space-x-2 px-3 py-2 hover:bg-slate-50 dark:hover:bg-zinc-800/20 text-slate-500 dark:text-zinc-400 rounded-lg text-xs font-semibold">
              <Download className="w-4 h-4" />
              <span>Backup Archives</span>
            </div>
          </div>
        </div>

        {/* DETAILS PANEL PANEL */}
        <div className="md:col-span-2 space-y-6">
          {/* PROFILE CARD */}
          <div className="glass-card p-6 space-y-4">
            <h3 className="font-display font-bold text-base text-slate-850 dark:text-zinc-100 flex items-center space-x-2">
              <User className="w-5 h-5 text-brand-500" />
              <span>Personal Profile Credentials</span>
            </h3>

            <form onSubmit={handleProfileSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1">
                    Display Profile Name
                  </label>
                  <input
                    type="text"
                    required
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1">
                    New Security Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Leave blank to keep current"
                      className="input-field pr-10 font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white rounded-xl text-xs font-bold transition"
              >
                Apply Credentials Revision
              </button>
            </form>
          </div>

          {/* STANDARDS CONFIG CARD */}
          <div className="glass-card p-6 space-y-4">
            <h3 className="font-display font-bold text-base text-slate-850 dark:text-zinc-100 flex items-center space-x-2">
              <Coins className="w-5 h-5 text-brand-500" />
              <span>Base Currency Standard</span>
            </h3>

            <div className="space-y-4">
              <div>
                <span className="text-xs text-slate-400 block mb-3">
                  Choose the local fiat denomination indicator for all ledger
                  balances:
                </span>
                <div className="flex flex-wrap gap-2">
                  {["$", "€", "£", "¥", "₹", "₪"].map((curr) => {
                    const isActive = settings.currency === curr;
                    return (
                      <button
                        key={curr}
                        onClick={() => handleCurrencyChange(curr)}
                        className={`px-4 py-2.5 rounded-xl font-mono font-bold text-sm border flex items-center space-x-1.5 transition ${
                          isActive
                            ? "border-brand-500 bg-brand-500/10 text-brand-500"
                            : "border-slate-100 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-800/10 text-slate-500 dark:text-zinc-300"
                        }`}
                      >
                        <span>{curr}</span>
                        {isActive && <Check className="w-3.5 h-3.5" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="text-xs text-slate-400 block mb-3">
                  Switch the interface theme instantly across the full app.
                </span>
                <div className="flex flex-wrap gap-2">
                  {(["light", "dark"] as const).map((themeOption) => {
                    const isActive = settings.theme === themeOption;
                    return (
                      <button
                        key={themeOption}
                        onClick={() => handleThemeChange(themeOption)}
                        className={`px-4 py-2.5 rounded-xl text-sm font-semibold border transition ${
                          isActive
                            ? "border-brand-500 bg-brand-500/10 text-brand-500"
                            : "border-slate-100 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-800/10 text-slate-500 dark:text-zinc-300"
                        }`}
                      >
                        {themeOption === "dark" ? "Dark mode" : "Light mode"}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* BACKUP & RESTORE MODULE CARD */}
          <div className="glass-card p-6 space-y-4">
            <h3 className="font-display font-bold text-base text-slate-850 dark:text-zinc-100 flex items-center space-x-2">
              <Globe className="w-5 h-5 text-brand-500" />
              <span>Backup System Archives</span>
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Secure your accounting data pipelines by downloading full state
              JSON archives. You can relocate files across browsers or restore
              backups directly below.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              {/* Export */}
              <button
                onClick={handleExportBackup}
                className="flex items-center justify-center space-x-2 px-4 py-2.5 bg-brand-500 hover:bg-brand-600 text-white rounded-xl text-xs font-bold transition shadow-sm"
              >
                <Download className="w-4 h-4" />
                <span>Download Ledger Backup (.json)</span>
              </button>

              {/* Import trigger */}
              <div className="relative flex items-center justify-center border border-dashed border-slate-200 dark:border-zinc-850 hover:border-brand-500 hover:bg-slate-50/50 dark:hover:bg-zinc-800/10 px-4 py-2 rounded-xl cursor-pointer transition text-xs font-bold text-slate-600 dark:text-zinc-300">
                <Upload className="w-4 h-4 mr-2" />
                <span>Upload & Restore Backup File</span>
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImportBackup}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* DANGER PURGE ZONE */}
          <div className="border border-rose-500/20 bg-rose-500/5 rounded-2xl p-6 space-y-4">
            <h3 className="font-display font-bold text-base text-rose-500 flex items-center space-x-2">
              <AlertOctagon className="w-5 h-5" />
              <span>Sovereign Purge Zone</span>
            </h3>
            <p className="text-xs text-rose-500/80 leading-relaxed">
              Purging data is permanent. Standard resets return the database
              nodes to high-fidelity initial demo values, while deleting your
              profile completely clears local credentials.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                onClick={handleResetData}
                className="flex items-center space-x-1 px-4 py-2 bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 rounded-xl text-xs font-bold transition"
              >
                <RefreshCw className="w-4 h-4 mr-1" />
                <span>Reset to Factory Demo Data</span>
              </button>

              <button
                onClick={handleDeleteProfile}
                className="flex items-center space-x-1 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition"
              >
                <Trash2 className="w-4 h-4 mr-1" />
                <span>Purge Profile & Data Complete</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
