import { Text, View } from "react-native";

export default function ActivityTab() {
  return (
    <View className="flex-1 items-center justify-center bg-white dark:bg-neutral-950">
      <Text className="text-xl font-semibold text-neutral-900 dark:text-white">
        Activity
      </Text>
      <Text className="mt-2 text-neutral-600 dark:text-neutral-400">
        Placeholder tab
      </Text>
    </View>
  );
}
