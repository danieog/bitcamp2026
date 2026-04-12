import React, { useState, useCallback, useEffect } from "react";
import { useRouter, useFocusEffect } from "expo-router";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { Image } from "expo-image";
import { getSession, hasSession } from "../userSession";

const API_BASE = "https://entangled-reattach-oak.ngrok-free.dev";

// ─── Types ───────────────────────────────────────────────────────────────────

type Friend = {
  meetupId: number;
  userId: number;
  name: string;
  location: string;
  time: string;
  verified: boolean;
  myName: string;
};

// ─── Main Component ──────────────────────────────────────────────────────────

export default function FriendsScreen() {
  const router = useRouter();

  const [friends, setFriends] = useState<Friend[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const { userId: sessionUserId, name: sessionName } = getSession();
  const userId = sessionUserId ?? 1;

  useEffect(() => {
    if (!hasSession()) {
      router.replace("/(tabs)/login");
    }
  }, [router]);

  // ─── Fetch meetups whenever this screen comes into focus ──────────────────

  const fetchFriends = async (isRefresh = false) => {
    try {
      isRefresh ? setRefreshing(true) : setLoading(true);
      setError("");

      const [meetupsRes, usersRes] = await Promise.all([
        fetch(`${API_BASE}/meetup/${userId}`, {
          headers: { "ngrok-skip-browser-warning": "true" },
        }),
        fetch(`${API_BASE}/users`, {
          headers: { "ngrok-skip-browser-warning": "true" },
        }),
      ]);

      if (!meetupsRes.ok || !usersRes.ok) {
        setError("Failed to load friends.");
        return;
      }

      const meetups = await meetupsRes.json();
      const users: any[] = await usersRes.json();

      // Build name lookup from users list
      const nameMap: Record<number, string> = {};
      users.forEach((u) => { nameMap[u.id] = u.name; });

      const myName = nameMap[userId] ?? sessionName;

      const list: Friend[] = meetups.map((m: any) => {
        const otherId = m.user1_id === userId ? m.user2_id : m.user1_id;
        return {
          meetupId: m.id,
          userId: otherId,
          name: nameMap[otherId] ?? `User ${otherId}`,
          location: m.location,
          time: m.time,
          verified: m.verified,
          myName,
        };
      });

      setFriends(list);
    } catch (err) {
      setError("Could not connect to backend.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Re-fetch every time this screen is focused
  useFocusEffect(
    useCallback(() => {
      fetchFriends();
    }, [])
  );

  // ─── Render a single friend card ──────────────────────────────────────────

  const renderFriend = ({ item }: { item: Friend }) => {
    const avatarLetter = item.name?.[0]?.toUpperCase() ?? "?";
    // Sort IDs so both users always land in the same room as matches.tsx
    const roomId = [userId, item.userId].sort((a, b) => a - b).join("-");
    const meetupDate = new Date(item.time).toLocaleDateString([], {
      month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
    });

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() =>
          // Routes to chat.tsx — same pathname used in matches.tsx
          router.push({
            pathname: "/(tabs)/chat",
            params: { roomId, matchName: item.name, myName: item.myName },
          })
        }
        activeOpacity={0.8}
      >
        <View style={[styles.avatar, item.verified && styles.avatarVerified]}>
          <Text style={styles.avatarText}>{avatarLetter}</Text>
        </View>

        <View style={styles.cardInfo}>
          <View style={styles.cardTopRow}>
            <Text style={styles.cardName}>{item.name}</Text>
            {item.verified && (
              <View style={styles.verifiedBadge}>
                <Text style={styles.verifiedText}>✓ Met IRL</Text>
              </View>
            )}
          </View>
          <Text style={styles.cardSub}>📍 {item.location}</Text>
          <Text style={styles.cardSub}>🕐 {meetupDate}</Text>
        </View>

        <Text style={styles.arrow}>›</Text>
      </TouchableOpacity>
    );
  };

  // ─── UI ───────────────────────────────────────────────────────────────────

  return (
    <View style={styles.wrapper}>
      <Image source={require('../../assets/images/clouds.gif')} style={styles.cloudsImage} contentFit="cover" />
      <Image source={require('../../assets/images/farm.png')} style={styles.backgroundImage} contentFit="contain" />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>Friends</Text>
        <Text style={styles.headerSub}>People you've been matched with</Text>
      </View>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Loading friends...</Text>
        </View>
      ) : error ? (
        <View style={styles.centered}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => fetchFriends()}>
            <Text style={styles.retryText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      ) : friends.length === 0 ? (
        <View style={styles.centered}>
          <Text style={styles.emptyEmoji}>🌱</Text>
          <Text style={styles.emptyTitle}>No friends yet</Text>
          <Text style={styles.emptySubtitle}>
            Go to Matches to get paired with someone!
          </Text>
          {/* Routes back to matches.tsx */}
          <TouchableOpacity
            style={styles.goMatchButton}
            onPress={() => router.push("/(tabs)/matches")}
          >
            <Text style={styles.goMatchText}>Find a Match</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={friends}
          keyExtractor={(item) => item.meetupId.toString()}
          renderItem={renderFriend}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => fetchFriends(true)}
              tintColor="#007AFF"
            />
          }
        />
      )}
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: "#DEE8F7",
  },
  cloudsImage: {
    position: "absolute",
    top: 0,
    left: 0,
    right: -20,
    width: "120%",
    height: "25%",
    opacity: 0.4,
    zIndex: 0,
  },
  backgroundImage: {
    position: "absolute",
    left: 0,
    right: 0,
    top: "55%",
    width: "100%",
    height: "45%",
    opacity: 0.2,
  },
  header: {
    paddingTop: 64,
    paddingHorizontal: 24,
    paddingBottom: 16,
    zIndex: 1,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#1a1a1a",
    fontFamily: 'Poppins_600SemiBold',
  },
  headerSub: {
    fontSize: 14,
    color: "#666",
    marginTop: 2,
  },
  list: {
    padding: 16,
    gap: 12,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 3,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#A1CEDC',
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  avatarVerified: {
    backgroundColor: "#34C759",
  },
  avatarText: {
    fontSize: 20,
    color: "#fff",
    fontWeight: "bold",
    fontFamily: 'Poppins_600SemiBold',
  },
  cardInfo: {
    flex: 1,
    gap: 2,
  },
  cardTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  cardName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1a1a1a",
    fontFamily: 'Poppins_600SemiBold',
  },
  verifiedBadge: {
    backgroundColor: "#e8fdf0",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  verifiedText: {
    color: "#34C759",
    fontSize: 11,
    fontWeight: "bold",
  },
  cardSub: {
    fontSize: 12,
    color: "#888",
  },
  arrow: {
    fontSize: 22,
    color: '#A1CEDC',
    marginLeft: 8,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
    gap: 8,
  },
  loadingText: {
    color: "#666",
    fontSize: 15,
    marginTop: 8,
  },
  errorText: {
    color: "red",
    fontSize: 15,
    textAlign: "center",
  },
  retryButton: {
    marginTop: 8,
    backgroundColor: '#A1CEDC',
    borderRadius: 40,
    paddingHorizontal: 24,
    paddingVertical: 10,
  },
  retryText: {
    color: "#fff",
    fontWeight: '600',
    fontFamily: 'Poppins_600SemiBold',
  },
  emptyEmoji: {
    fontSize: 52,
    marginBottom: 4,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1a1a1a",
    fontFamily: 'Poppins_600SemiBold',
  },
  emptySubtitle: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
  },
  goMatchButton: {
    marginTop: 12,
    backgroundColor: '#A1CEDC',
    borderRadius: 40,
    paddingHorizontal: 28,
    paddingVertical: 12,
  },
  goMatchText: {
    color: "#fff",
    fontWeight: '600',
    fontSize: 15,
    fontFamily: 'Poppins_600SemiBold',
  },
});