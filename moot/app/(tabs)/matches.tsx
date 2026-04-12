import React, { useState, useEffect } from "react";
import { useRouter } from "expo-router";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { Image } from "expo-image";

const API_BASE = "https://entangled-reattach-oak.ngrok-free.dev";

// ─── Types ───────────────────────────────────────────────────────────────────

type Match = {
  matched_with: string;
  matched_id: number;
  compatibility: number;
};

// ─── Main Component ──────────────────────────────────────────────────────────

export default function MatchesScreen() {
  const router = useRouter();

  const [match, setMatch] = useState<Match | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Hardcoded for now — will come from login/profile later
  const userId = 1;

  useEffect(() => {
    fetchMatch();
  }, []);

  const fetchMatch = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_BASE}/match/${userId}`, {
        headers: { "ngrok-skip-browser-warning": "true" },
      });

      if (!response.ok) {
        setError(response.status === 404 ? "User not found." : `Server error: ${response.status}`);
        return;
      }

      const data = await response.json();

      if (data?.error) {
        setError(data.error);
      } else if (
        typeof data?.matched_with === "string" &&
        typeof data?.matched_id === "number" &&
        typeof data?.compatibility === "number"
      ) {
        setMatch(data);
      } else {
        setError("Unexpected response from server.");
      }
    } catch (err) {
      setError("Could not connect to backend. Is it running?");
    } finally {
      setLoading(false);
    }
  };

  // ─── Shared background ────────────────────────────────────────────────────

  const Background = ({ children }: { children: React.ReactNode }) => (
    <View style={styles.wrapper}>
      <Image source={require('../../assets/images/clouds.gif')} style={styles.cloudsImage} contentFit="cover" />
      <Image source={require('../../assets/images/farm.png')} style={styles.backgroundImage} contentFit="contain" />
      {children}
    </View>
  );

  // ─── Loading ──────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <Background>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Finding your match...</Text>
        </View>
      </Background>
    );
  }

  // ─── Error / no match ─────────────────────────────────────────────────────

  if (error || !match) {
    return (
      <Background>
        <View style={styles.centered}>
          <Text style={styles.errorText}>{error || "No match data available."}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchMatch}>
            <Text style={styles.retryText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      </Background>
    );
  }

  // ─── Match found ──────────────────────────────────────────────────────────

  const avatarLetter = match.matched_with?.[0]?.toUpperCase() ?? "?";
  // Sort IDs so both users always land in the same room
  const roomId = [userId, match.matched_id].sort((a, b) => a - b).join("-");

  return (
    <Background>
      <View style={styles.container}>

        <Text style={styles.header}>Your Match</Text>
        <Text style={styles.subheader}>
          Based on your personality, we found someone compatible for you!
        </Text>

        {/* Match card */}
        <View style={styles.card}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{avatarLetter}</Text>
          </View>

          <Text style={styles.name}>{match.matched_with}</Text>

          <View style={styles.compatibilityBadge}>
            <Text style={styles.compatibilityText}>
              {match.compatibility}% Compatible
            </Text>
          </View>

          <Text style={styles.description}>
            You and {match.matched_with} have a strong personality match.
            Start a conversation to get to know each other!
          </Text>
        </View>

        {/* ─── Action buttons ─────────────────────────────────────────── */}
        <View style={styles.buttonRow}>

          {/* Opens chat.tsx with this match's room */}
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() =>
              router.push({
                pathname: "/(tabs)/chat",
                params: { roomId, matchName: match.matched_with },
              })
            }
          >
            <Text style={styles.primaryButtonText}>💬  Start Chat</Text>
          </TouchableOpacity>

          {/* Opens friends.tsx */}
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => router.push("/(tabs)/friends")}
          >
            <Text style={styles.secondaryButtonText}>👥  All Friends</Text>
          </TouchableOpacity>

        </View>

        {/* Refresh — subtle link style so buttons above are the clear CTA */}
        <TouchableOpacity style={styles.refreshButton} onPress={fetchMatch}>
          <Text style={styles.refreshText}>Refresh Match</Text>
        </TouchableOpacity>

      </View>
    </Background>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: '#DEE8F7',
  },
  container: {
    flex: 1,
    backgroundColor: "transparent",
    padding: 24,
    zIndex: 1,
  },
  backgroundImage: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '50%',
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
    zIndex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  header: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#1a1a1a",
    marginTop: 20,
    marginBottom: 8,
  },
  subheader: {
    fontSize: 15,
    color: "#666",
    marginBottom: 24,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#007AFF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  avatarText: {
    fontSize: 32,
    color: "#fff",
    fontWeight: "bold",
  },
  name: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1a1a1a",
    marginBottom: 12,
  },
  compatibilityBadge: {
    backgroundColor: "#e8f4ff",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 6,
    marginBottom: 16,
  },
  compatibilityText: {
    color: "#007AFF",
    fontWeight: "bold",
    fontSize: 15,
  },
  description: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    lineHeight: 20,
  },
  loadingText: {
    marginTop: 12,
    color: "#666",
    fontSize: 15,
  },
  errorText: {
    color: "red",
    fontSize: 15,
    textAlign: "center",
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: "#007AFF",
    borderRadius: 20,
    paddingHorizontal: 24,
    paddingVertical: 10,
  },
  retryText: {
    color: "#fff",
    fontWeight: "bold",
  },
  buttonRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 20,
  },
  primaryButton: {
    flex: 1,
    backgroundColor: "#007AFF",
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: "center",
    shadowColor: "#007AFF",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  primaryButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 15,
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#007AFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  secondaryButtonText: {
    color: "#007AFF",
    fontWeight: "bold",
    fontSize: 15,
  },
  refreshButton: {
    marginTop: 12,
    paddingVertical: 12,
    alignItems: "center",
  },
  refreshText: {
    color: "#666",
    fontWeight: "600",
    fontSize: 14,
    textDecorationLine: "underline",
  },
});