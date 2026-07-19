import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import toast from 'react-hot-toast';

interface AuthState {
  user: { name: string } | null;
  isAuthenticated: boolean;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    hydrateAuth: (state) => {
      try {
        const storedAuth = localStorage.getItem('fintech_auth');
        if (storedAuth) {
          const parsed = JSON.parse(storedAuth);
          state.user = parsed.user;
          state.isAuthenticated = parsed.isAuthenticated;
        }
      } catch (e) {
        console.error('Error hydrating auth', e);
      }
    },
    login: (state, action: PayloadAction<{ name: string; password?: string }>) => {
      const { name, password } = action.payload;
      const storedCredsRaw = localStorage.getItem('fintech_creds');

      if (!storedCredsRaw) {
        // First login: register credentials
        const creds = { name, password: password || '123456' };
        localStorage.setItem('fintech_creds', JSON.stringify(creds));
        state.user = { name };
        state.isAuthenticated = true;
        
        // Persist auth state
        localStorage.setItem('fintech_auth', JSON.stringify({ user: { name }, isAuthenticated: true }));
        toast.success(`Welcome, ${name}! Your credentials have been registered.`);
      } else {
        try {
          const storedCreds = JSON.parse(storedCredsRaw);
          if (storedCreds.name.toLowerCase() === name.toLowerCase() && storedCreds.password === password) {
            state.user = { name: storedCreds.name };
            state.isAuthenticated = true;
            
            // Persist auth state
            localStorage.setItem('fintech_auth', JSON.stringify({ user: { name: storedCreds.name }, isAuthenticated: true }));
            toast.success(`Welcome back, ${storedCreds.name}!`);
          } else {
            toast.error('Incorrect password or username.');
          }
        } catch (err) {
          // If JSON parse fails, overwrite
          const creds = { name, password: password || '123456' };
          localStorage.setItem('fintech_creds', JSON.stringify(creds));
          state.user = { name };
          state.isAuthenticated = true;
          localStorage.setItem('fintech_auth', JSON.stringify({ user: { name }, isAuthenticated: true }));
          toast.success(`Welcome, ${name}!`);
        }
      }
    },
    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      localStorage.removeItem('fintech_auth');
      toast.success('Logged out successfully');
    },
    updateProfile: (state, action: PayloadAction<{ name: string; password?: string }>) => {
      const { name, password } = action.payload;
      const storedCredsRaw = localStorage.getItem('fintech_creds');
      let oldPassword = '123456';
      if (storedCredsRaw) {
        try {
          const parsed = JSON.parse(storedCredsRaw);
          oldPassword = parsed.password;
        } catch (_) {}
      }

      const updatedCreds = { name, password: password || oldPassword };
      localStorage.setItem('fintech_creds', JSON.stringify(updatedCreds));
      if (state.user) {
        state.user.name = name;
        localStorage.setItem('fintech_auth', JSON.stringify({ user: { name }, isAuthenticated: true }));
      }
      toast.success('Profile updated successfully');
    },
    deleteAccountState: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      localStorage.removeItem('fintech_auth');
      localStorage.removeItem('fintech_creds');
      localStorage.removeItem('fintech_finance');
      toast.success('Your profile and all local data have been completely deleted.');
    }
  },
});

export const { login, logout, hydrateAuth, updateProfile, deleteAccountState } = authSlice.actions;
export default authSlice.reducer;
