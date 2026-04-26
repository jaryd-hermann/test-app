import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Session } from "@supabase/supabase-js";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type AuthState = {
  session: Session | null;
  hydrated: boolean;
  onboardingComplete: boolean;
  setSession: (session: Session | null) => void;
  setHydrated: (value: boolean) => void;
  setOnboardingComplete: (value: boolean) => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      session: null,
      hydrated: false,
      onboardingComplete: false,
      setSession: (session) => set({ session }),
      setHydrated: (hydrated) => set({ hydrated }),
      setOnboardingComplete: (onboardingComplete) => set({ onboardingComplete }),
    }),
    {
      name: "auth-store",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ onboardingComplete: state.onboardingComplete }),
    },
  ),
);
