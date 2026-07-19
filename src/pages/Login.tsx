import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { motion, useAnimation } from "motion/react";
import { Scale, Lock, User, Eye, EyeOff } from "lucide-react";
import { login } from "../features/authSlice";
import { RootState } from "../app/store";

export default function Login() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isAuthenticated = useSelector(
    (state: RootState) => state.auth.isAuthenticated,
  );

  const [showPassword, setShowPassword] = useState(false);
  const controls = useAnimation();

  // Check if already authenticated and redirect
  useEffect(() => {
    if (isAuthenticated) {
      navigate("/");
    }
  }, [isAuthenticated, navigate]);

  const onSubmit = async (data: any) => {
    const originalCreds = localStorage.getItem("fintech_creds");
    let isCorrect = true;

    if (originalCreds) {
      try {
        const parsed = JSON.parse(originalCreds);
        if (
          parsed.name.toLowerCase() !== data.name.toLowerCase() ||
          parsed.password !== data.password
        ) {
          isCorrect = false;
        }
      } catch (_) {}
    }

    if (!isCorrect) {
      // Trigger error shake animation
      await controls.start({
        x: [0, -10, 10, -10, 10, 0],
        transition: { duration: 0.4 },
      });
    }

    dispatch(login(data));
  };

  const isFirstTime = !localStorage.getItem("fintech_creds");

  return (
    <div className="min-h-screen w-screen flex items-center justify-center bg-slate-50 dark:bg-dark-bg p-4 relative overflow-hidden font-sans select-none">
      {/* Absolute ambient light decor */}
      <div className="absolute -top-40 -left-40 w-[500px] h-[500px] bg-brand-500/10 dark:bg-brand-500/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-[500px] h-[500px] bg-emerald-500/10 dark:bg-emerald-500/5 blur-[120px] rounded-full pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full max-w-md"
      >
        <motion.div
          animate={controls}
          className="glass-card p-8 md:p-10 shadow-xl"
        >
          {/* Logo Heading */}
          <div className="text-center mb-8">
            <div className="w-14 h-14 bg-gradient-to-tr from-brand-600 to-emerald-400 rounded-2xl mx-auto flex items-center justify-center mb-4 shadow-xl shadow-brand-500/20 text-white">
              <Scale className="w-6 h-6" strokeWidth={2.25} />
            </div>
            <h1 className="font-display font-extrabold text-2xl tracking-tight text-slate-800 dark:text-zinc-100">
              VaultTracker
            </h1>
            <p className="text-sm text-slate-500 dark:text-zinc-400 mt-2">
              {isFirstTime
                ? "Create your secure offline wallet password."
                : "Enter credentials to decrypt your dashboard."}
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Username Input */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 dark:text-zinc-500 uppercase tracking-wider mb-2">
                Name / Alias
              </label>
              <div className="relative flex items-center">
                <div className="absolute inset-y-0 left-0 w-12 flex items-center justify-center pointer-events-none z-10">
                  <User
                    className="w-[18px] h-[18px] text-slate-400 dark:text-zinc-500 transition-colors duration-150"
                    strokeWidth={2}
                  />
                </div>
                <input
                  {...register("name", { required: true })}
                  type="text"
                  placeholder="e.g., Avi"
                  className="input-field !pl-12 pr-4 w-full relative z-0"
                  autoFocus
                />
              </div>
              {errors.name && (
                <span className="text-xs text-rose-500 mt-1 block">
                  Name is required
                </span>
              )}
            </div>

            {/* Password Input */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 dark:text-zinc-500 uppercase tracking-wider mb-2">
                Decryption Password
              </label>
              <div className="relative flex items-center">
                <div className="absolute inset-y-0 left-0 w-12 flex items-center justify-center pointer-events-none z-10">
                  <Lock
                    className="w-[18px] h-[18px] text-slate-400 dark:text-zinc-500 transition-colors duration-150"
                    strokeWidth={2}
                  />
                </div>
                <input
                  {...register("password", { required: true })}
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••"
                  className="input-field !pl-12 !pr-12 w-full relative z-0"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 w-12 flex items-center justify-center text-slate-400 hover:text-slate-600 dark:text-zinc-500 dark:hover:text-zinc-300 transition-colors z-10"
                >
                  {showPassword ? (
                    <EyeOff className="w-[18px] h-[18px]" strokeWidth={2} />
                  ) : (
                    <Eye className="w-[18px] h-[18px]" strokeWidth={2} />
                  )}
                </button>
              </div>
              {errors.password && (
                <span className="text-xs text-rose-500 mt-1 block">
                  Password is required
                </span>
              )}
            </div>

            {/* Action Submit Button */}
            <button
              type="submit"
              className="w-full mt-2 py-3.5 bg-gradient-to-r from-brand-600 to-emerald-500 hover:from-brand-500 hover:to-emerald-400 text-white rounded-xl font-bold shadow-lg shadow-brand-500/20 active:scale-[0.99] transition duration-150"
            >
              {isFirstTime
                ? "Register & Initialize Wallet"
                : "Unlock Dashboard"}
            </button>
          </form>

          {/* Secure details footer */}
          <div className="mt-8 text-center border-t border-slate-100 dark:border-zinc-800/80 pt-6">
            <span className="text-[10px] text-slate-400 dark:text-zinc-500 font-mono tracking-wider block uppercase">
              🔒 256-bit AES client-side local Sandbox
            </span>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
