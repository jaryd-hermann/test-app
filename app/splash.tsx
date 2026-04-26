import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function SplashScreen() {
  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-neutral-950">
      <View className="flex-1 items-center justify-center px-8">
        <Text className="mb-2 text-3xl font-semibold text-neutral-900 dark:text-white">
          Test App
        </Text>
        <Text className="mb-10 text-center text-base text-neutral-600 dark:text-neutral-400">
          Sign in with your email to continue.
        </Text>
        <Pressable
          className="rounded-full bg-neutral-900 px-8 py-3 dark:bg-white"
          onPress={() => router.push("/sign-in")}
        >
          <Text className="text-center text-base font-medium text-white dark:text-neutral-900">
            Continue to sign in
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
