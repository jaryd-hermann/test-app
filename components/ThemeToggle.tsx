import FontAwesome from "@expo/vector-icons/FontAwesome";
import { useTheme } from "@react-navigation/native";
import type { ComponentProps } from "react";
import { Pressable } from "react-native";

import { useThemeStore } from "@/store/theme-store";

type FaName = ComponentProps<typeof FontAwesome>["name"];

/** Cycles system → light → dark. Icons reflect current preference. */
export function ThemeToggle() {
  const theme = useTheme();
  const preference = useThemeStore((s) => s.preference);
  const cyclePreference = useThemeStore((s) => s.cyclePreference);

  const icon: FaName =
    preference === "system"
      ? "adjust"
      : preference === "dark"
        ? "moon-o"
        : "sun-o";

  return (
    <Pressable
      accessibilityLabel={`Color theme: ${preference}. Tap to change.`}
      accessibilityRole="button"
      hitSlop={12}
      className="mr-3 px-1 py-1"
      onPress={() => cyclePreference()}
    >
      <FontAwesome name={icon} size={22} color={theme.colors.text} />
    </Pressable>
  );
}
