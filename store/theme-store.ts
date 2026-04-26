import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type ThemePreference = "light" | "dark" | "system";

type ThemeState = {
  preference: ThemePreference;
  cyclePreference: () => void;
};

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      preference: "system",
      cyclePreference: () => {
        const order: ThemePreference[] = ["system", "light", "dark"];
        const cur = get().preference;
        const i = order.indexOf(cur);
        set({ preference: order[(i + 1) % order.length] });
      },
    }),
    {
      name: "theme-preference",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ preference: s.preference }),
    },
  ),
);
