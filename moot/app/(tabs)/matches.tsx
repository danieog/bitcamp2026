import React, { useState, useCallback } from "react";
import { useRouter, useFocusEffect } from "expo-router";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Modal,
  TextInput,
  Platform,
  Alert,
} from "react-native";
import { Image } from "expo-image";
import DateTimePicker from "@react-native-community/datetimepicker";
import { getSession, hasSession, clearSession } from "../userSession";

const API_BASE = "https://entangled-reattach-oak.ngrok-free.dev";

type Match = {
  matched_with: string;
  matched_id: number;
  compatibility: number;
};

export default function MatchesScreen() {
  const router = useRouter();

  const [match, setMatch] = useState<Match | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Meetup modal state
  const [showModal, setShowModal] = useState(false);
  const [location, setLocation] = useState("");
  const [meetupDate, setMeetupDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [scheduling, setScheduling] = useState(false);
  const [meetupSuccess, setMeetupSuccess] = useState(false);

  const session = getSession();
  const userId = session.userId ?? 1;

  useFocusEffect(
    useCallback(() => {
      if (!hasSession()) {
        router.replace("/(tabs)/login");
        return;
      }
      fetchMatch();
    }, [router])
  );

  const fetchMatch = async () => {
    try {
      setLoading(true);
      setError("");
      setMeetupSuccess(false);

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
    } catch {
      setError("Could not connect to backend. Is it running?");
    } finally {
      setLoading(false);
    }
  };

  const scheduleMeetup = async () => {
    if (!location.trim() || !match) return;
    setScheduling(true);
    try {
      const res = await fetch(`${API_BASE}/meetup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true",
        },
        body: JSON.stringify({
          user1_id: userId,
          user2_id: match.matched_id,
          location: location.trim(),
          time: meetupDate.toISOString(),
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || `Server error ${res.status}`);
      }

      setShowModal(false);
      setLocation("");
      setMeetupSuccess(true);
    } catch (err: any) {
      Alert.alert("Couldn't schedule meetup", err.message ?? "Check backend.");
    } finally {
      setScheduling(false);
    }
  };

  const Background = ({ children }: { children: React.ReactNode }) => (
    <View style={styles.wrapper}>
      <Image source={require('../../assets/images/clouds.gif')} style={styles.cloudsImage} contentFit="cover" />
      <Image source={require('../../assets/images/farm.png')} style={styles.backgroundImage} contentFit="contain" />
      {children}
    </View>
  );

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

  const avatarLetter = match.matched_with?.[0]?.toUpperCase() ?? "?";
  const roomId = [userId, match.matched_id].sort((a, b) => a - b).join("-");

  return (
    <Background>
      <View style={styles.container}>
        <View style={styles.topRow}>
          <Text style={styles.header}>Your Match</Text>
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={() => { clearSession(); router.replace("/(tabs)/login"); }}
          >
            <Text style={styles.logoutText}>Log Out</Text>
          </TouchableOpacity>
        </View>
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

        {/* Success banner */}
        {meetupSuccess && (
          <View style={styles.successBanner}>
            <Text style={styles.successText}>
              Meetup scheduled! Check Friends to see it.
            </Text>
          </View>
        )}

        {/* Action buttons */}
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() =>
              router.push({
                pathname: "/(tabs)/chat",
                params: { roomId, matchName: match.matched_with, myName: session.name },
              })
            }
          >
            <Text style={styles.primaryButtonText}>💬  Start Chat</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => setShowModal(true)}
          >
            <Text style={styles.secondaryButtonText}>📅  Meet Up</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.refreshButton}
          onPress={() => router.push("/(tabs)/friends")}
        >
          <Text style={styles.refreshText}>👥  All Friends</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.refreshButton} onPress={fetchMatch}>
          <Text style={styles.refreshText}>Refresh Match</Text>
        </TouchableOpacity>
      </View>

      {/* ── Schedule Meetup Modal ── */}
      <Modal visible={showModal} transparent animationType="slide" onRequestClose={() => setShowModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Schedule a meetup</Text>
            <Text style={styles.modalSub}>with {match.matched_with}</Text>

            <Text style={styles.modalLabel}>Location</Text>
            <TextInput
              style={styles.modalInput}
              value={location}
              onChangeText={setLocation}
              placeholder="e.g. Campus Center, Main Library"
              placeholderTextColor="#aaa"
            />

            <Text style={styles.modalLabel}>Date &amp; Time</Text>
            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => {
                setShowDatePicker(true);
                setShowTimePicker(false);
              }}
            >
              <Text style={styles.dateButtonText}>
                📅  {meetupDate.toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" })}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => {
                setShowTimePicker(true);
                setShowDatePicker(false);
              }}
            >
              <Text style={styles.dateButtonText}>
                🕐  {meetupDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </Text>
            </TouchableOpacity>

            {showDatePicker && (
              <DateTimePicker
                value={meetupDate}
                mode="date"
                display={Platform.OS === "ios" ? "inline" : "default"}
                minimumDate={new Date()}
                onChange={(_, date) => {
                  setShowDatePicker(Platform.OS === "ios");
                  if (date) setMeetupDate(prev => {
                    const next = new Date(date);
                    next.setHours(prev.getHours(), prev.getMinutes());
                    return next;
                  });
                }}
              />
            )}
            {showTimePicker && (
              <DateTimePicker
                value={meetupDate}
                mode="time"
                display={Platform.OS === "ios" ? "inline" : "default"}
                onChange={(_, date) => {
                  setShowTimePicker(Platform.OS === "ios");
                  if (date) setMeetupDate(prev => {
                    const next = new Date(prev);
                    next.setHours(date.getHours(), date.getMinutes());
                    return next;
                  });
                }}
              />
            )}

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalCancel}
                onPress={() => { setShowModal(false); setLocation(""); }}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalConfirm, (!location.trim() || scheduling) && { opacity: 0.5 }]}
                onPress={scheduleMeetup}
                disabled={!location.trim() || scheduling}
              >
                {scheduling
                  ? <ActivityIndicator color="#fff" />
                  : <Text style={styles.modalConfirmText}>Schedule</Text>
                }
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </Background>
  );
}

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: '#DEE8F7' },
  container: { flex: 1, backgroundColor: "transparent", padding: 24, zIndex: 1 },
  backgroundImage: { position: 'absolute', left: 0, right: 0, top: '50%', width: '100%', height: '50%', opacity: 0.3 },
  cloudsImage: { position: 'absolute', top: 0, left: 0, right: -20, width: '120%', height: '30%', opacity: 0.5, zIndex: 1 },
  centered: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24 },
  header: { fontSize: 28, fontWeight: "bold", color: "#1a1a1a", fontFamily: 'Poppins_600SemiBold' },
  subheader: { fontSize: 15, color: "#666", marginBottom: 24 },
  card: { backgroundColor: "#fff", borderRadius: 20, padding: 24, alignItems: "center", shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 3 },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#A1CEDC', justifyContent: "center", alignItems: "center", marginBottom: 16 },
  avatarText: { fontSize: 32, color: "#fff", fontWeight: "bold", fontFamily: 'Poppins_600SemiBold' },
  name: { fontSize: 24, fontWeight: "bold", color: "#1a1a1a", marginBottom: 12, fontFamily: 'Poppins_600SemiBold' },
  compatibilityBadge: { backgroundColor: "rgba(161,206,220,0.2)", borderRadius: 20, paddingHorizontal: 16, paddingVertical: 6, marginBottom: 16 },
  compatibilityText: { color: '#1D3D47', fontWeight: "bold", fontSize: 15 },
  description: { fontSize: 14, color: "#666", textAlign: "center", lineHeight: 20 },
  successBanner: { marginTop: 16, backgroundColor: "#e8fdf0", borderRadius: 12, padding: 12, alignItems: "center" },
  successText: { color: "#34C759", fontWeight: "600", fontSize: 14 },
  buttonRow: { flexDirection: "row", gap: 12, marginTop: 20 },
  primaryButton: { flex: 1, backgroundColor: '#A1CEDC', borderRadius: 40, paddingVertical: 14, alignItems: "center" },
  primaryButtonText: { color: '#fff', fontWeight: '600', fontSize: 15, fontFamily: 'Poppins_600SemiBold' },
  secondaryButton: { flex: 1, backgroundColor: "#fff", borderRadius: 40, paddingVertical: 14, alignItems: "center", borderWidth: 2, borderColor: '#1D3D47' },
  secondaryButtonText: { color: '#1D3D47', fontWeight: '600', fontSize: 15, fontFamily: 'Poppins_600SemiBold' },
  refreshButton: { marginTop: 12, paddingVertical: 12, alignItems: "center" },
  refreshText: { color: '#1D3D47', fontWeight: "600", fontSize: 14, textDecorationLine: "underline" },
  loadingText: { marginTop: 12, color: "#666", fontSize: 15 },
  errorText: { color: "red", fontSize: 15, textAlign: "center", marginBottom: 16 },
  retryButton: { backgroundColor: '#A1CEDC', borderRadius: 40, paddingHorizontal: 24, paddingVertical: 10 },
  retryText: { color: '#fff', fontWeight: '600', fontFamily: 'Poppins_600SemiBold' },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "flex-end" },
  modalCard: { backgroundColor: "#fff", borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  modalTitle: { fontSize: 20, fontWeight: "bold", color: "#1a1a1a", marginBottom: 2, fontFamily: 'Poppins_600SemiBold' },
  modalSub: { fontSize: 14, color: "#666", marginBottom: 20 },
  modalLabel: { fontSize: 13, color: "#888", marginBottom: 6, marginTop: 12 },
  modalInput: { borderWidth: 1, borderColor: "#ddd", borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: "#1a1a1a", backgroundColor: "#fafafa" },
  dateButton: { borderWidth: 1, borderColor: "#ddd", borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, marginBottom: 8, backgroundColor: "#fafafa" },
  dateButtonText: { fontSize: 15, color: "#1a1a1a" },
  modalButtons: { flexDirection: "row", gap: 12, marginTop: 24 },
  modalCancel: { flex: 1, borderWidth: 2, borderColor: "#ccc", borderRadius: 40, paddingVertical: 14, alignItems: "center" },
  modalCancelText: { color: "#666", fontWeight: "600", fontSize: 15 },
  modalConfirm: { flex: 1, backgroundColor: '#A1CEDC', borderRadius: 40, paddingVertical: 14, alignItems: "center" },
  modalConfirmText: { color: '#fff', fontWeight: '600', fontSize: 15, fontFamily: 'Poppins_600SemiBold' },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, marginBottom: 8 },
  logoutButton: { borderWidth: 1, borderColor: '#1D3D47', borderRadius: 40, paddingVertical: 6, paddingHorizontal: 14 },
  logoutText: { color: '#1D3D47', fontSize: 13, fontWeight: '600', fontFamily: 'Poppins_600SemiBold' },
});
