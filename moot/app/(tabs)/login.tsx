import { Image } from 'expo-image';
import React, { useState } from "react";
import { ScrollView, StyleSheet, TextInput, Button, Text, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";

// import { loginRequest } from "../api/auth";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    setError("");

    try {
      // TEMP: replace with backend call
      // const data = await loginRequest(email, password);

      const res = await fetch("http://YOUR_BACKEND_URL/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || "Login failed");
      }

      console.log("Login success:", data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.wrapper}>
      <Image source={require('../../assets/images/clouds.gif')} style={styles.cloudsImage} contentFit="cover" />
      <Image source={require('../../assets/images/farm.png')} style={styles.backgroundImage} contentFit="contain"/>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.titleContainer}>
          <ThemedText type="title">Log In</ThemedText>
          <ThemedText type="subtitle">
            Welcome back to MOOT! Let's get you back to the farm!
          </ThemedText>
        </View>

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

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <Button
            title={loading ? "Logging in..." : "Login"}
            onPress={handleLogin}
            disabled={loading}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: '#DEE8F7',
  },
  backgroundImage: {
    position: 'absolute',
    bottom: -50,
    width: '100%',
    height: '48%',
    opacity: 0.3,
  },
  cloudsImage: {
    position: 'absolute',
    top: 6,
    left: 0,
    right: -20,
    width: '100%',
    height: '30%',
    opacity: 0.5,
    zIndex: 0,
  },
  container: {
    backgroundColor: 'transparent',
    flexGrow: 1,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    zIndex: 1,
  },
  titleContainer: {
    alignItems: "center",
    marginBottom: 24,
    gap: 20,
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