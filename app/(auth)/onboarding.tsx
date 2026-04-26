import { router } from "expo-router";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAuthStore } from "@/store/auth-store";

const STEPS = [
  {
    title: "Welcome",
    body: "This is step one of onboarding. Replace with your product copy.",
  },
  {
    title: "How it works",
    body: "Step two: explain core value. Completion is stored locally via Zustand persist.",
  },
];

export default function OnboardingScreen() {
  const [step, setStep] = useState(0);
  const setOnboardingComplete = useAuthStore((s) => s.setOnboardingComplete);

  const isLast = step >= STEPS.length - 1;

  const goNext = () => {
    if (isLast) {
      setOnboardingComplete(true);
      router.replace("/home");
      return;
    }
    setStep((s) => s + 1);
  };

  const current = STEPS[step];

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-neutral-950">
      <View className="flex-1 justify-center px-6">
        <Text className="mb-2 text-sm font-medium text-neutral-500">
          {step + 1} / {STEPS.length}
        </Text>
        <Text className="mb-4 text-2xl font-semibold text-neutral-900 dark:text-white">
          {current.title}
        </Text>
        <Text className="mb-10 text-base leading-6 text-neutral-600 dark:text-neutral-400">
          {current.body}
        </Text>

        <Pressable
          className="items-center rounded-full bg-neutral-900 py-3 dark:bg-white"
          onPress={goNext}
        >
          <Text className="text-base font-medium text-white dark:text-neutral-900">
            {isLast ? "Get started" : "Next"}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
