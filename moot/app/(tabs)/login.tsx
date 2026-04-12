import { Image } from 'expo-image';
import React, { useState } from "react";
import { ScrollView, StyleSheet, TextInput, TouchableOpacity, Text, View, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { setSession } from "../userSession";

const API_BASE = "https://entangled-reattach-oak.ngrok-free.dev";

export default function LoginScreen() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Please enter your name.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${API_BASE}/users`, {
        headers: { "ngrok-skip-browser-warning": "true" },
      });

      if (!res.ok) throw new Error("Could not reach server.");

      const users: { id: number; name: string }[] = await res.json();
      const match = users.find(
        (u) => u.name.toLowerCase() === trimmed.toLowerCase()
      );

      if (!match) {
        setError("No profile found. Take the quiz to create one!");
        return;
      }

      setSession(match.id, match.name);
      router.push("/(tabs)/matches");
    } catch (err: any) {
      setError(err.message ?? "Could not connect to backend.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.wrapper}>
      <Image source={require('../../assets/images/clouds.gif')} style={styles.cloudsImage} contentFit="cover" />
      <Image source={require('../../assets/images/farm.png')} style={styles.backgroundImage} contentFit="contain" />
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>Enter your name to pick up where you left off.</Text>
        </View>

        <View style={styles.form}>
          <TextInput
            placeholder="Your name"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
            style={styles.input}
            onSubmitEditing={handleLogin}
            returnKeyType="go"
          />

          {error ? <Text style={styles.error}>{error}</Text> : null}

          {error.includes("quiz") && (
            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => router.push("/(tabs)/onboarding")}
            >
              <Text style={styles.secondaryButtonText}>Take the Quiz</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={[styles.button, (!name.trim() || loading) && { opacity: 0.5 }]}
            onPress={handleLogin}
            disabled={!name.trim() || loading}
          >
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.buttonText}>Log In</Text>
            }
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: '#DEE8F7' },
  backgroundImage: { position: 'absolute', bottom: -50, width: '100%', height: '48%', opacity: 0.3 },
  cloudsImage: { position: 'absolute', top: 0, left: 0, right: -20, width: '120%', height: '30%', opacity: 0.5, zIndex: 1 },
  container: { flexGrow: 1, padding: 24, alignItems: 'center', justifyContent: 'center', gap: 10, zIndex: 1 },
  titleContainer: { alignItems: "center", marginBottom: 24, gap: 8 },
  title: { fontSize: 28, fontWeight: "bold", color: "#1a1a1a" },
  subtitle: { fontSize: 15, color: "#666", textAlign: "center" },
  form: { width: "100%", gap: 12 },
  input: { borderWidth: 1, borderColor: "#ccc", padding: 14, borderRadius: 12, fontSize: 16, backgroundColor: "#fff", color: "#1a1a1a" },
  error: { color: "red", fontSize: 14, textAlign: "center" },
  button: { backgroundColor: "#007AFF", padding: 14, borderRadius: 12, alignItems: "center" },
  buttonText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  secondaryButton: { borderWidth: 2, borderColor: "#007AFF", padding: 14, borderRadius: 12, alignItems: "center" },
  secondaryButtonText: { color: "#007AFF", fontWeight: "bold", fontSize: 16 },
});
