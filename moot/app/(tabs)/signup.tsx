import { Image } from "expo-image";
import React, { useState } from "react";
import { ScrollView, StyleSheet, TextInput, Button, Text, View } from "react-native";
import { router } from "expo-router";


import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 16,
    backgroundColor: '#DEE8F7',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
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
  backgroundImage: {
    position: 'absolute',
    left: 16,
    right: 0,
    bottom: -45,
    width: '100%',
    height: '50%',
    opacity: 0.3,
  },
  cloudsImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: -20,
    width: '120%',
    height: '30%',
    opacity: 0.5,
    zIndex: -1,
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
      <View style={styles.titleContainer}>
        <ThemedText type="title">Sign Up</ThemedText>
        <ThemedText type="subtitle">
          Welcome to MOOT! Let's get you used to the farm!
        </ThemedText>
      </View>

      <Image source={require('../../assets/images/clouds.gif')} style={styles.cloudsImage} contentFit="cover" />
      <Image source={require('../../assets/images/farm.png')} style={styles.backgroundImage} contentFit="contain"/>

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