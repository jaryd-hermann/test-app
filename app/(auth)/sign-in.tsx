import { router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  Text,
  TextInput,
  useColorScheme,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { supabase } from "@/lib/supabase";

type Mode = "signIn" | "signUp";

type Status = "idle" | "loading" | "error" | "info";

export default function SignInScreen() {
  const colorScheme = useColorScheme();
  const [mode, setMode] = useState<Mode>("signIn");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<string | null>(null);

  const switchMode = (next: Mode) => {
    setMode(next);
    setMessage(null);
    setStatus("idle");
  };

  const submit = async () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setMessage("Enter your email and password.");
      setStatus("error");
      return;
    }
    if (password.length < 6) {
      setMessage("Password must be at least 6 characters.");
      setStatus("error");
      return;
    }

    setStatus("loading");
    setMessage(null);

    if (mode === "signIn") {
      const { error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (error) {
        setStatus("error");
        setMessage(error.message);
        return;
      }

      router.replace("/");
      return;
    }

    const { data, error } = await supabase.auth.signUp({
      email: trimmedEmail,
      password,
    });

    if (error) {
      setStatus("error");
      const duplicate =
        /already\s*registered|already\s*exists|user\s*already/i.test(
          error.message,
        );
      setMessage(
        duplicate
          ? "This email is already registered. Switch to Sign in and use your password."
          : error.message,
      );
      return;
    }

    if (data.session) {
      router.replace("/");
      return;
    }

    setStatus("info");
    setMessage(
      "Check your email to confirm your account, then sign in here.",
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-neutral-950">
      <View className="flex-1 justify-center px-6">
        <Text className="mb-1 text-2xl font-semibold text-neutral-900 dark:text-white">
          {mode === "signIn" ? "Sign in" : "Create account"}
        </Text>
        <Text className="mb-8 text-neutral-600 dark:text-neutral-400">
          {mode === "signIn"
            ? "Log in with the email and password you used to register."
            : "Register with email and password. If email confirmation is on in Supabase, you will verify by email before signing in."}
        </Text>

        <Text className="mb-2 text-sm font-medium text-neutral-700 dark:text-neutral-300">
          Email
        </Text>
        <TextInput
          className="mb-4 rounded-lg border border-neutral-300 bg-neutral-50 px-4 py-3 text-base text-neutral-900 dark:border-neutral-600 dark:bg-neutral-900 dark:text-white"
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          placeholder="you@example.com"
          placeholderTextColor="#a3a3a3"
          value={email}
          onChangeText={setEmail}
        />

        <Text className="mb-2 text-sm font-medium text-neutral-700 dark:text-neutral-300">
          Password
        </Text>
        <TextInput
          className="mb-6 rounded-lg border border-neutral-300 bg-neutral-50 px-4 py-3 text-base text-neutral-900 dark:border-neutral-600 dark:bg-neutral-900 dark:text-white"
          autoCapitalize="none"
          autoCorrect={false}
          placeholder="••••••••"
          placeholderTextColor="#a3a3a3"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <Pressable
          className="mb-4 items-center rounded-full bg-neutral-900 py-3 dark:bg-white"
          disabled={status === "loading"}
          onPress={() => void submit()}
        >
          {status === "loading" ? (
            <ActivityIndicator
              color={colorScheme === "dark" ? "#171717" : "#fff"}
            />
          ) : (
            <Text className="text-base font-medium text-white dark:text-neutral-900">
              {mode === "signIn" ? "Log in" : "Create account"}
            </Text>
          )}
        </Pressable>

        <Pressable
          className="mb-6 self-center py-2"
          disabled={status === "loading"}
          onPress={() => switchMode(mode === "signIn" ? "signUp" : "signIn")}
        >
          <Text className="text-center text-sm text-neutral-600 underline dark:text-neutral-400">
            {mode === "signIn"
              ? "Need an account? Register"
              : "Already have an account? Sign in"}
          </Text>
        </Pressable>

        {message ? (
          <Text
            className={`text-center text-sm ${
              status === "error"
                ? "text-red-600"
                : "text-neutral-600 dark:text-neutral-400"
            }`}
          >
            {message}
          </Text>
        ) : null}

        <Pressable className="mt-8 self-center" onPress={() => router.back()}>
          <Text className="text-neutral-500 underline dark:text-neutral-400">
            Back
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
