<<<<<<< HEAD
import React, { useState } from "react";
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
} from "react-native";
import { useRouter } from "expo-router";

type Match = {
    id: number;
    name: string;
    age: number;
    gender: string;
    location: string;
    likes: string[];
    dislikes: string[];
    favMovie: string;
    favShow: string;
    favMusic: string;
    favBook: string;
    favFood: string;
    score: number;
};

// Placeholder data — replace with your actual data source
const mockMatches: Match[] = [
    {
        id: 1,
        name: "Sarah Rodriguez",
        age: 24,
        gender: "Female",
        location: "Brussels, BE",
        likes: ["Hiking", "Coffee", "Dogs"],
        dislikes: ["Spiders", "Rain", "Traffic"],
        favMovie: "Inception",
        favShow: "Breaking Bad",
        favMusic: "R&B",
        favBook: "1984",
        favFood: "Sushi",
        score: 82,
    },
    {
        id: 2,
        name: "James Chen",
        age: 26,
        gender: "Male",
        location: "Antwerp, BE",
        likes: ["Gaming", "Cooking", "Travel"],
        dislikes: ["Crowds", "Cold weather", "Loud music"],
        favMovie: "Interstellar",
        favShow: "The Office",
        favMusic: "Jazz",
        favBook: "Dune",
        favFood: "Pizza",
        score: 74,
    },
    {
        id: 3,
        name: "Emma Laurent",
        age: 23,
        gender: "Female",
        location: "Ghent, BE",
        likes: ["Reading", "Yoga", "Art"],
        dislikes: ["Fast food", "Noise", "Smoking"],
        favMovie: "Amélie",
        favShow: "Fleabag",
        favMusic: "Indie",
        favBook: "Normal People",
        favFood: "Thai",
        score: 91,
    },
];

export default function Matches() {
    const router = useRouter();
    const [currentMatchIndex, setCurrentMatchIndex] = useState(0);

    const match = mockMatches[currentMatchIndex];

    if (!match) {
        return (
            <View style={styles.container}>
                <View style={styles.card}>
                    <Text style={styles.emptyText}>No more matches to show!</Text>
                </View>
            </View>
        );
    }

    const initials = match.name
        .split(" ")
        .map((n) => n[0])
        .join("");

    const handlePass = () => {
        if (currentMatchIndex < mockMatches.length - 1) {
            setCurrentMatchIndex(currentMatchIndex + 1);
        } else {
            setCurrentMatchIndex(mockMatches.length);
        }
    };

    const handleMatch = () => {
        router.push({
            pathname: "/(tabs)/chat",
            params: {
                matchId: String(match.id),
                matchName: match.name,
            },
        });
    };

    return (
        <ScrollView contentContainerStyle={styles.container} bounces={false}>
            <View style={styles.card}>
                {/* Header */}
                <View style={styles.header}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>{initials}</Text>
                    </View>
                    <View>
                        <Text style={styles.name}>{match.name}</Text>
                        <Text style={styles.info}>
                            {match.age} · {match.gender} · {match.location}
                        </Text>
                    </View>
                </View>

                <View style={styles.divider} />

                {/* Likes */}
                <View style={styles.pillRow}>
                    <Text style={styles.pillLabel}>Likes</Text>
                    <View style={styles.pillContainer}>
                        {match.likes.map((like) => (
                            <View key={like} style={styles.likePill}>
                                <Text style={styles.likePillText}>{like}</Text>
                            </View>
                        ))}
                    </View>
                </View>

                {/* Dislikes */}
                <View style={styles.pillRow}>
                    <Text style={styles.pillLabel}>Dislikes</Text>
                    <View style={styles.pillContainer}>
                        {match.dislikes.map((dislike) => (
                            <View key={dislike} style={styles.dislikePill}>
                                <Text style={styles.dislikePillText}>{dislike}</Text>
                            </View>
                        ))}
                    </View>
                </View>

                <View style={styles.divider} />

                {/* Favorites */}
                <Text style={styles.sectionLabel}>Favorites</Text>
                <View style={styles.favGrid}>
                    <View style={styles.favItem}>
                        <Text style={styles.favLabel}>Movie</Text>
                        <Text style={styles.favValue}>{match.favMovie}</Text>
                    </View>
                    <View style={styles.favItem}>
                        <Text style={styles.favLabel}>TV show</Text>
                        <Text style={styles.favValue}>{match.favShow}</Text>
                    </View>
                    <View style={styles.favItem}>
                        <Text style={styles.favLabel}>Music</Text>
                        <Text style={styles.favValue}>{match.favMusic}</Text>
                    </View>
                    <View style={styles.favItem}>
                        <Text style={styles.favLabel}>Book</Text>
                        <Text style={styles.favValue}>{match.favBook}</Text>
                    </View>
                    <View style={[styles.favItem, { width: "100%" }]}>
                        <Text style={styles.favLabel}>Food</Text>
                        <Text style={styles.favValue}>{match.favFood}</Text>
                    </View>
                </View>

                <View style={styles.divider} />

                {/* Score */}
                <View style={styles.scoreRow}>
                    <Text style={styles.scoreLabel}>Compatibility score</Text>
                    <Text style={styles.scoreValue}>{match.score}</Text>
                </View>

                {/* Buttons */}
                <View style={styles.buttonRow}>
                    <TouchableOpacity style={styles.passButton} onPress={handlePass}>
                        <Text style={styles.passButtonText}>Pass</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.matchButton} onPress={handleMatch}>
                        <Text style={styles.matchButtonText}>Match</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Counter */}
            <Text style={styles.counter}>
                {currentMatchIndex + 1} of {mockMatches.length} potential matches
            </Text>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        justifyContent: "center",
        padding: 20,
        backgroundColor: "#f5f5f5",
    },
    card: {
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 24,
        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 2 },
        elevation: 2,
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
    },
    avatar: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: "#EEEDFE",
        justifyContent: "center",
        alignItems: "center",
    },
    avatarText: {
        fontSize: 18,
        fontWeight: "500",
        color: "#3C3489",
    },
    name: {
        fontSize: 18,
        fontWeight: "500",
    },
    info: {
        fontSize: 13,
        color: "#999",
        marginTop: 2,
    },
    divider: {
        height: 1,
        backgroundColor: "#e0e0e0",
        marginVertical: 16,
    },
    pillRow: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 8,
        marginBottom: 10,
    },
    pillLabel: {
        fontSize: 13,
        color: "#999",
        minWidth: 70,
        marginTop: 3,
    },
    pillContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 6,
        flex: 1,
    },
    likePill: {
        backgroundColor: "#EAF3DE",
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 100,
    },
    likePillText: {
        fontSize: 12,
        color: "#27500A",
    },
    dislikePill: {
        backgroundColor: "#FCEBEB",
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 100,
    },
    dislikePillText: {
        fontSize: 12,
        color: "#791F1F",
    },
    sectionLabel: {
        fontSize: 13,
        color: "#999",
        marginBottom: 8,
    },
    favGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
    },
    favItem: {
        backgroundColor: "#f5f5f5",
        borderRadius: 8,
        padding: 10,
        width: "48%",
    },
    favLabel: {
        fontSize: 11,
        color: "#aaa",
    },
    favValue: {
        fontSize: 13,
        fontWeight: "500",
        marginTop: 2,
    },
    scoreRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    scoreLabel: {
        fontSize: 13,
        color: "#999",
    },
    scoreValue: {
        fontSize: 24,
        fontWeight: "500",
        color: "#534AB7",
    },
    buttonRow: {
        flexDirection: "row",
        gap: 12,
        marginTop: 16,
    },
    passButton: {
        flex: 1,
        padding: 14,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: "#ccc",
        alignItems: "center",
    },
    passButtonText: {
        fontSize: 15,
        fontWeight: "500",
        color: "#999",
    },
    matchButton: {
        flex: 1,
        padding: 14,
        borderRadius: 8,
        backgroundColor: "#534AB7",
        alignItems: "center",
    },
    matchButtonText: {
        fontSize: 15,
        fontWeight: "500",
        color: "#fff",
    },
    counter: {
        textAlign: "center",
        fontSize: 13,
        color: "#aaa",
        marginTop: 16,
    },
    emptyText: {
        fontSize: 16,
        color: "#999",
        textAlign: "center",
        padding: 40,
    },
=======
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";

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
    fetchMatch();
  }, []);

  const fetchMatch = async () => {
    try {
      setLoading(true);

      // Call your backend's match route
      const response = await fetch(`http://localhost:8000/match/${userId}`);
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
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Finding your match...</Text>
      </View>
    );
  }

  // Show error if something went wrong
  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchMatch}>
          <Text style={styles.retryText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Show the match
  return (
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
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
    padding: 24,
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
>>>>>>> 70fa763fd7392864fd69fdfc287e92953ccd2585
});