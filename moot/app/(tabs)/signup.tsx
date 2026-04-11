import React, { useState } from "react";
import { ScrollView, StyleSheet, TextInput, Button, Text, View } from "react-native";
import { router } from "expo-router";


import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 16,
  },
  titleContainer: {
    alignItems: "center",
    marginBottom: 24,
  },
  form: {
    gap: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 12,
    borderRadius: 8,
  },
  error: {
    color: "red",
  },
});

export default function SignupScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    router.push("/onboarding");
    /** 
    setError("");
    setLoading(true);

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    } else if (password.length < 8 || confirmPassword.length < 8) {
      setError("Password must be at least 8 characters");
      setLoading(false);
      return;
    }


    try {
      const res = await fetch("http://YOUR_BACKEND_URL/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || "Signup failed");
      }

      console.log("Signup success:", data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    } */
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Sign Up</ThemedText>
        <ThemedText type="subtitle">
          Welcome to MOOT! Let's get you used to the farm!
        </ThemedText>
      </ThemedView>

      {/* FORM */}
      <View style={styles.form}>
        <TextInput
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          style={styles.input}
        />

        <TextInput
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          style={styles.input}
        />

        <TextInput
          placeholder="Confirm Password"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry
          style={styles.input}
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Button
          title={loading ? "Creating account..." : "Sign Up"}
          onPress={handleSignup}
          disabled={loading}
        />
      </View>
    </ScrollView>
  );
}