import { router, Stack } from "expo-router";
import { Pressable, Text, View } from "react-native";

import { supabase } from "@/lib/supabase";

export default function SettingsScreen() {
  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <>
      <Stack.Screen
        options={{
          headerLeft: () => (
            <Pressable
              onPress={() => router.back()}
              className="ml-2 px-2 py-2"
              hitSlop={12}
            >
              <Text className="text-base text-blue-600">Close</Text>
            </Pressable>
          ),
        }}
      />
      <View className="flex-1 bg-white px-6 pt-4 dark:bg-neutral-950">
        <Text className="mb-4 text-lg font-semibold text-neutral-900 dark:text-white">
          Account
        </Text>
        <Pressable
          className="items-center rounded-lg bg-red-600 py-3"
          onPress={() => void signOut()}
        >
          <Text className="font-medium text-white">Sign out</Text>
        </Pressable>
      </View>
    </>
  );
}
