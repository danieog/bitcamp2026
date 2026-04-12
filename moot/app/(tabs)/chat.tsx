import React, { useState, useEffect, useRef, useCallback } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from "react-native";
import { Image } from "expo-image";
import { getSession, hasSession } from "../userSession";

// ngrok gives https — WebSocket needs wss://
// Update this URL whenever you restart ngrok
const WS_BASE = "wss://entangled-reattach-oak.ngrok-free.dev";

// ─── Types ───────────────────────────────────────────────────────────────────

type Message = {
  id: string;
  sender: string;
  text: string;
  isMe: boolean;
};

// ─── Main Component ──────────────────────────────────────────────────────────

export default function ChatScreen() {
  // roomId, matchName, and myName are passed in from matches.tsx or friends.tsx
  const { roomId, matchName, myName } = useLocalSearchParams<{
    roomId: string;
    matchName: string;
    myName: string;
  }>();
  const router = useRouter();

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [connected, setConnected] = useState(false);

  // Route param takes priority; fall back to session name, then "Me"
  const senderName = myName ?? getSession().name;

  const ws = useRef<WebSocket | null>(null);
  const reconnectTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shouldReconnect = useRef(true);

  // Reference to the message list so we can auto-scroll
  const flatListRef = useRef<FlatList>(null);

  // ─── Connect to backend ───────────────────────────────────────────────────
  const connect = useCallback(() => {
    const room = roomId ?? "default";
    const socket = new WebSocket(`${WS_BASE}/chat/${room}`);
    ws.current = socket;

    socket.onopen = () => setConnected(true);

    socket.onmessage = (event) => {
      // Messages arrive as "SenderName: message text"
      const colonIndex = event.data.indexOf(": ");
      if (colonIndex === -1) return;
      const sender = event.data.slice(0, colonIndex);
      const text = event.data.slice(colonIndex + 2);

      setMessages((prev) => [
        ...prev,
        { id: Date.now().toString(), sender, text, isMe: false },
      ]);
    };

    socket.onerror = () => setConnected(false);

    socket.onclose = () => {
      setConnected(false);
      // Auto-reconnect after 3 seconds if the screen is still mounted
      if (shouldReconnect.current) {
        reconnectTimeout.current = setTimeout(connect, 3000);
      }
    };
  }, [roomId]);

  useEffect(() => {
    if (!hasSession()) {
      router.replace("/(tabs)/login");
    }
  }, [router]);

  useEffect(() => {
    shouldReconnect.current = true;
    connect();

    return () => {
      // Stop reconnect loop and close cleanly on unmount
      shouldReconnect.current = false;
      if (reconnectTimeout.current) clearTimeout(reconnectTimeout.current);
      ws.current?.close();
    };
  }, [connect]);

  // ─── Auto-scroll to latest message ───────────────────────────────────────

  useEffect(() => {
    if (messages.length > 0) {
      flatListRef.current?.scrollToEnd({ animated: true });
    }
  }, [messages]);

  // ─── Send a message ───────────────────────────────────────────────────────

  const sendMessage = () => {
    if (!input.trim() || !ws.current || ws.current.readyState !== WebSocket.OPEN) return;

    // Send formatted as "Name: text" so the receiver can split sender/text
    ws.current.send(`${senderName}: ${input}`);

    setMessages((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        sender: senderName,
        text: input,
        isMe: true,
      },
    ]);

    setInput("");
  };

  // ─── Render each message bubble ───────────────────────────────────────────

  const renderMessage = ({ item }: { item: Message }) => (
    <View style={[styles.messageBubble, item.isMe ? styles.myMessage : styles.theirMessage]}>
      {!item.isMe && (
        <Text style={styles.senderName}>{item.sender}</Text>
      )}
      <Text style={[styles.messageText, item.isMe && styles.myMessageText]}>
        {item.text}
      </Text>
    </View>
  );

  // ─── No room selected (opened from tab bar directly) ─────────────────────

  if (!roomId) {
    return (
      <View style={styles.wrapper}>
        <Image source={require('../../assets/images/clouds.gif')} style={styles.cloudsImage} contentFit="cover" />
        <Image source={require('../../assets/images/farm.png')} style={styles.backgroundImage} contentFit="contain" />
        <View style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>💬</Text>
          <Text style={styles.emptyText}>Go to Matches or Friends to start a chat.</Text>
        </View>
      </View>
    );
  }

  // ─── UI ───────────────────────────────────────────────────────────────────

  return (
    <View style={styles.wrapper}>
      <Image source={require('../../assets/images/clouds.gif')} style={styles.cloudsImage} contentFit="cover" />
      <Image source={require('../../assets/images/farm.png')} style={styles.backgroundImage} contentFit="contain" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push("/(tabs)/matches")} style={styles.backButton}>
          <Text style={styles.backText}>‹ Back</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerName}>{matchName ?? "Chat"}</Text>
          <View style={[styles.statusDot, { backgroundColor: connected ? "#34C759" : "#FF3B30" }]} />
        </View>
        {/* Spacer to keep name centered */}
        <View style={{ width: 60 }} />
      </View>

      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={90}
      >
        {/* Message list */}
        {messages.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>👋</Text>
            <Text style={styles.emptyText}>Say hi to {matchName ?? "your match"}!</Text>
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={(item) => item.id}
            renderItem={renderMessage}
            onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
            style={styles.messageList}
          />
        )}

        {/* Input bar */}
        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder="Type a message..."
            placeholderTextColor="#999"
            onSubmitEditing={sendMessage}
            returnKeyType="send"
            multiline
          />
          <TouchableOpacity
            style={[styles.sendButton, !input.trim() && styles.sendButtonDisabled]}
            onPress={sendMessage}
            disabled={!input.trim()}
          >
            <Text style={styles.sendButtonText}>↑</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: '#DEE8F7',
    alignItems: "center",
    justifyContent: "center",
  },
  container: {
    flex: 1,
    backgroundColor: "transparent",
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

  // ─── Header ──────────────────────────────────────────────────────────────
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 56,
    paddingBottom: 12,
    paddingHorizontal: 16,
    backgroundColor: "rgba(222,232,247,0.95)",
    zIndex: 2,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.06)",
  },
  backButton: {
    width: 60,
  },
  backText: {
    fontSize: 17,
    color: '#1D3D47',
    fontWeight: "600",
    fontFamily: 'Poppins_600SemiBold',
  },
  headerCenter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  headerName: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#1a1a1a",
    fontFamily: 'Poppins_600SemiBold',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },

  // ─── Messages ─────────────────────────────────────────────────────────────
  messageList: {
    flex: 1,
    padding: 16,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  emptyEmoji: {
    fontSize: 48,
  },
  emptyText: {
    fontSize: 16,
    color: "#666",
  },
  messageBubble: {
    maxWidth: "75%",
    padding: 10,
    borderRadius: 16,
    marginBottom: 8,
  },
  myMessage: {
    backgroundColor: '#1D3D47',
    alignSelf: "flex-end",
    borderBottomRightRadius: 4,
  },
  theirMessage: {
    backgroundColor: "#ffffff",
    alignSelf: "flex-start",
    borderBottomLeftRadius: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 1,
  },
  senderName: {
    fontSize: 11,
    color: "#888",
    marginBottom: 2,
  },
  messageText: {
    fontSize: 15,
    color: "#1a1a1a",
  },
  myMessageText: {
    color: "#fff",
  },

  // ─── Input ────────────────────────────────────────────────────────────────
  inputBar: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    padding: 12,
    paddingBottom: Platform.OS === "ios" ? 28 : 12,
    backgroundColor: "rgba(222,232,247,0.97)",
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.06)",
  },
  input: {
    flex: 1,
    backgroundColor: "#f0f0f0",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    color: "#1a1a1a",
    maxHeight: 100,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#A1CEDC',
    justifyContent: "center",
    alignItems: "center",
  },
  sendButtonDisabled: {
    backgroundColor: "#ccc",
  },
  sendButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
});