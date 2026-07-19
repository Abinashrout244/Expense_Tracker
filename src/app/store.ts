import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/authSlice";
import financeReducer from "../features/financeSlice";

// Hydrate initial state from localStorage to avoid overwriting persisted data on startup
const persistedAuthRaw = localStorage.getItem("fintech_auth");
const persistedFinanceRaw = localStorage.getItem("fintech_finance");

const preloadedState: any = {};
if (persistedAuthRaw) {
  try {
    preloadedState.auth = JSON.parse(persistedAuthRaw);
  } catch (e) {
    console.error("Failed to parse persisted auth", e);
  }
}
if (persistedFinanceRaw) {
  try {
    preloadedState.finance = JSON.parse(persistedFinanceRaw);
  } catch (e) {
    console.error("Failed to parse persisted finance", e);
  }
}

export const store = configureStore({
  reducer: {
    auth: authReducer as any,
    finance: financeReducer as any,
  } as any,
  preloadedState: preloadedState as any,
});

// Persist Redux state to localStorage on subsequent state changes
let isInitial = true;
store.subscribe(() => {
  // Skip the very first call which fires during store creation
  if (isInitial) {
    isInitial = false;
    return;
  }
  const state = store.getState();
  try {
    localStorage.setItem("fintech_auth", JSON.stringify(state.auth));
    localStorage.setItem("fintech_finance", JSON.stringify(state.finance));
  } catch (e) {
    console.error("Failed to persist store to localStorage", e);
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
