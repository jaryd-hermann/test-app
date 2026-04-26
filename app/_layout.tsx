import "react-native-gesture-handler";
import "../global.css";

import FontAwesome from "@expo/vector-icons/FontAwesome";
import { ThemeProvider, DarkTheme, DefaultTheme } from "@react-navigation/native";
import { useFonts } from "expo-font";
import { Stack, useRouter } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { PostHogProvider, usePostHog } from "posthog-react-native";
import { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import "react-native-reanimated";

import { ThemeSync } from "@/components/ThemeSync";
import { useColorScheme } from "@/components/useColorScheme";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/store/auth-store";
import { useThemeStore } from "@/store/theme-store";

export { ErrorBoundary } from "expo-router";

SplashScreen.preventAutoHideAsync();

const POSTHOG_HOST = "https://us.i.posthog.com";
const POSTHOG_KEY = process.env.EXPO_PUBLIC_POSTHOG_API_KEY;

function PostHogBootstrap() {
  const posthog = usePostHog();

  useEffect(() => {
    posthog.capture("boilerplate_wiring_ping", {
      source: "root_layout",
    });
  }, [posthog]);

  return null;
}

function RootStack() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <ThemeSync />
      <StatusBar style={colorScheme === "dark" ? "light" : "dark"} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="splash" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="settings/index"
          options={{
            presentation: "modal",
            headerShown: true,
            title: "Settings",
          }}
        />
      </Stack>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
    ...FontAwesome.font,
  });
  const hydrated = useAuthStore((s) => s.hydrated);
  const setSession = useAuthStore((s) => s.setSession);
  const setHydrated = useAuthStore((s) => s.setHydrated);
  const router = useRouter();

  // Must run here — not inside RootStack. RootStack only mounts after
  // `hydrated` is true; putting init in RootStack deadlocks the splash.
  useEffect(() => {
    let active = true;

    const init = async () => {
      await Promise.all([
        useAuthStore.persist.rehydrate(),
        useThemeStore.persist.rehydrate(),
      ]);
      const { data } = await supabase.auth.getSession();
      if (!active) return;
      setSession(data.session ?? null);
      setHydrated(true);
    };

    void init();

    return () => {
      active = false;
    };
  }, [setSession, setHydrated]);

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session);
      if (event === "SIGNED_OUT") {
        router.replace("/splash");
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [router, setSession]);

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded && hydrated) {
      void SplashScreen.hideAsync();
    }
  }, [loaded, hydrated]);

  if (!loaded || !hydrated) {
    return null;
  }

  const tree = (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <RootStack />
    </GestureHandlerRootView>
  );

  if (POSTHOG_KEY) {
    return (
      <PostHogProvider
        apiKey={POSTHOG_KEY}
        options={{ host: POSTHOG_HOST }}
      >
        <PostHogBootstrap />
        {tree}
      </PostHogProvider>
    );
  }

  return tree;
}
