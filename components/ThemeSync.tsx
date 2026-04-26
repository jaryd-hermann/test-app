import { useEffect } from "react";
import { Appearance } from "react-native";

import { useThemeStore } from "@/store/theme-store";

/** Applies persisted theme preference to React Native (drives Navigation + NativeWind `dark:`). */
export function ThemeSync() {
  const preference = useThemeStore((s) => s.preference);

  useEffect(() => {
    if (preference === "system") {
      Appearance.setColorScheme(null);
    } else {
      Appearance.setColorScheme(preference);
    }
  }, [preference]);

  return null;
}
