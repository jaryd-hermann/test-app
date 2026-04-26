import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";

export default function HomeTab() {
  return (
    <View className="flex-1 items-center justify-center bg-white px-6 dark:bg-neutral-950">
      <Text className="mb-2 text-xl font-semibold text-neutral-900 dark:text-white">
        Welcome
      </Text>
      <Text className="mb-8 text-center text-neutral-600 dark:text-neutral-400">
        Use the sun / moon / adjust control in the header to switch light, dark,
        or system appearance.
      </Text>
      <Pressable
        className="rounded-full border border-neutral-300 px-5 py-2 dark:border-neutral-600"
        onPress={() => router.push("/settings")}
      >
        <Text className="font-medium text-neutral-900 dark:text-white">
          Open settings (modal)
        </Text>
      </Pressable>
    </View>
  );
}
