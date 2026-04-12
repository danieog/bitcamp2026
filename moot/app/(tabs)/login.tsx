import { Image } from 'expo-image';
import React, { useState } from "react";
import { ScrollView, StyleSheet, TextInput, TouchableOpacity, Text, View, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { setSession } from "../userSession";

const API_BASE = "https://entangled-reattach-oak.ngrok-free.dev";

export default function LoginScreen() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    const trimmedUser = username.trim();
    if (!trimmedUser || !password) {
      setError("Please enter your username and password.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${API_BASE}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true",
        },
        body: JSON.stringify({ username: trimmedUser, password }),
      });

      if (res.status === 401) {
        setError("Incorrect username or password.");
        return;
      }
      if (!res.ok) throw new Error(`Server error ${res.status}`);

      const user: { id: number; name: string; username: string } = await res.json();
      setSession(user.id, user.name, user.username ?? trimmedUser);
      router.push("/(tabs)/matches");
    } catch (err: any) {
      setError(err.message ?? "Could not connect to backend.");
    } finally {
      setLoading(false);
    }
  };

  const canSubmit = username.trim().length > 0 && password.length > 0;

  return (
    <View style={styles.wrapper}>
      <View pointerEvents="none" style={styles.bgLayer}>
        <Image source={require('../../assets/images/clouds.gif')} style={styles.cloudsImage} contentFit="cover" />
        <Image source={require('../../assets/images/farm.png')} style={styles.backgroundImage} contentFit="contain" />
      </View>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>Sign in to pick up where you left off.</Text>
        </View>

        <View style={styles.form}>
          <TextInput
            placeholder="Username"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            autoCorrect={false}
            style={styles.input}
            returnKeyType="next"
          />

          <TextInput
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            style={styles.input}
            onSubmitEditing={handleLogin}
            returnKeyType="go"
          />

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <TouchableOpacity
            style={[styles.button, (!canSubmit || loading) && { opacity: 0.5 }]}
            onPress={handleLogin}
            disabled={!canSubmit || loading}
          >
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.buttonText}>Log In</Text>
            }
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => router.push("/(tabs)/onboarding")}
          >
            <Text style={styles.secondaryButtonText}>New here? Sign Up</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: '#DEE8F7' },
  backgroundImage: { position: 'absolute', bottom: -50, width: '100%', height: '48%', opacity: 0.3 },
  cloudsImage: { position: 'absolute', top: 0, left: 0, right: -20, width: '120%', height: '60%', opacity: 0.5, zIndex: 1 },
  container: { flexGrow: 1, padding: 24, alignItems: 'center', justifyContent: 'center', gap: 10, zIndex: 1 },
  titleContainer: { alignItems: "center", marginBottom: 24, gap: 8 },
  title: { fontSize: 28, fontWeight: "bold", color: "#1a1a1a", fontFamily: 'Poppins_600SemiBold' },
  subtitle: { fontSize: 15, color: "#555", textAlign: "center" },
  form: { width: "100%", gap: 12 },
  input: { borderWidth: 1, borderColor: "#ccc", padding: 14, borderRadius: 12, fontSize: 16, backgroundColor: "#fff", color: "#1a1a1a" },
  error: { color: "red", fontSize: 14, textAlign: "center" },
  button: { backgroundColor: '#A1CEDC', padding: 14, borderRadius: 40, alignItems: "center" },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 16, fontFamily: 'Poppins_600SemiBold' },
  secondaryButton: { borderWidth: 2, borderColor: '#1D3D47', padding: 14, borderRadius: 40, alignItems: "center" },
  secondaryButtonText: { color: '#1D3D47', fontWeight: '600', fontSize: 16, fontFamily: 'Poppins_600SemiBold' },
  bgLayer: { ...StyleSheet.absoluteFillObject, zIndex: 0 },
});
