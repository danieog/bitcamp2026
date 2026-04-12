import React, { useState, useEffect } from "react";

const API_BASE = "https://entangled-reattach-oak.ngrok-free.dev"; // ngrok link
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { Image } from "expo-image";

// ─── Types ───────────────────────────────────────────────────────────────────

type Match = {
  matched_with: string;   // name of the matched person
  matched_id: number;     // their ID
  compatibility: number;  // compatibility percentage
};

// ─── Main Component ──────────────────────────────────────────────────────────

export default function MatchesScreen() {
  // Stores the match data
  const [match, setMatch] = useState<Match | null>(null);

  // Stores loading state — true while waiting for backend
  const [loading, setLoading] = useState(true);

  // Stores any error messages
  const [error, setError] = useState("");

  // Hardcoded for now — will come from login/profile later
  const userId = 1;

  // ─── Fetch match from backend when screen loads ───────────────────────────
  useEffect(() => {
    console.log("API_BASE:", API_BASE);
    fetchMatch();
  }, []);

  const fetchMatch = async () => {
    try {
      setLoading(true);

      // Call your backend's match route
      const response = await fetch(`${API_BASE}/match/${userId}`, {
        headers: {
          "ngrok-skip-browser-warning": "true",
        },
      });
      const data = await response.json();

      if (data.error) {
        setError(data.error);
      } else {
        setMatch(data);
      }
    } catch (err) {
      setError("Could not connect to backend. Is it running?");
    } finally {
      setLoading(false);
    }
  };

  // ─── UI ───────────────────────────────────────────────────────────────────

  // Show spinner while loading
  if (loading) {
    return (
      <View style={styles.wrapper}>
        <Image source={require('../../assets/images/clouds.gif')} style={styles.cloudsImage} contentFit="cover" />
        <Image source={require('../../assets/images/farm.png')} style={styles.backgroundImage} contentFit="contain" />
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Finding your match...</Text>
        </View>
      </View>
    );
  }

  // Show error if something went wrong
  if (error) {
    return (
      <View style={styles.wrapper}>
        <Image source={require('../../assets/images/clouds.gif')} style={styles.cloudsImage} contentFit="cover" />
        <Image source={require('../../assets/images/farm.png')} style={styles.backgroundImage} contentFit="contain" />
        <View style={styles.centered}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchMatch}>
            <Text style={styles.retryText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Show the match
  return (
    <View style={styles.wrapper}>
      <Image source={require('../../assets/images/clouds.gif')} style={styles.cloudsImage} contentFit="cover" />
      <Image source={require('../../assets/images/farm.png')} style={styles.backgroundImage} contentFit="contain" />
      <View style={styles.container}>

        {/* Header */}
        <Text style={styles.header}>Your Match</Text>
        <Text style={styles.subheader}>
          Based on your personality, we found someone compatible for you!
        </Text>

        {/* Match card */}
        <View style={styles.card}>

          {/* Avatar placeholder */}
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {match?.matched_with[0]}
            </Text>
          </View>

          {/* Name */}
          <Text style={styles.name}>{match?.matched_with}</Text>

          {/* Compatibility score */}
          <View style={styles.compatibilityBadge}>
            <Text style={styles.compatibilityText}>
              {match?.compatibility}% Compatible
            </Text>
          </View>

          {/* Description */}
          <Text style={styles.description}>
            You and {match?.matched_with} have a strong personality match.
            Start a conversation to get to know each other!
          </Text>

        </View>

        {/* Refresh button */}
        <TouchableOpacity style={styles.refreshButton} onPress={fetchMatch}>
          <Text style={styles.refreshText}>Refresh Match</Text>
        </TouchableOpacity>

      </View>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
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
  refreshButton: {
    marginTop: 24,
    backgroundColor: "#007AFF",
    borderRadius: 20,
    paddingVertical: 14,
    alignItems: "center",
  },
  refreshText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
});