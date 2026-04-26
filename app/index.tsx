import { Redirect } from "expo-router";

import { useAuthStore } from "@/store/auth-store";

export default function Index() {
  const session = useAuthStore((s) => s.session);
  const onboardingComplete = useAuthStore((s) => s.onboardingComplete);

  if (!session) {
    return <Redirect href="/splash" />;
  }

  if (!onboardingComplete) {
    return <Redirect href="/onboarding" />;
  }

  return <Redirect href="/home" />;
}
