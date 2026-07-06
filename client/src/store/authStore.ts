import { ROLES } from '@/lib/contant';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface UserState {
  id: number;
  email: string;
  name: string;
  role: ROLES;
  shop_id: number | null;
}

interface AuthStore {
  user: UserState | null;
  isAuthenticated: boolean;
  _hasHydrated: boolean; // 1. Add this internal tracking variable
  setUser: (user: UserState) => void;
  clearUser: () => void;
  setHasHydrated: (state: boolean) => void; // 2. Add this action setter
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      _hasHydrated: false, // Initialized as false
      setUser: (user) => set({ user, isAuthenticated: true }),
      clearUser: () => set({ user: null, isAuthenticated: false }),
      setHasHydrated: (state) => set({ _hasHydrated: state }),
    }),
    {
      name: 'auth-storage',
      // 3. This listener triggers automatically when storage loading finishes
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);