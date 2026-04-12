import React, { useState, useEffect, useRef } from "react";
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

// ngrok gives https — WebSocket needs wss://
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
  // roomId and matchName are passed in from matches.tsx or friends.tsx
  const { roomId, matchName } = useLocalSearchParams<{
    roomId: string;
    matchName: string;
  }>();
  const router = useRouter();

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [connected, setConnected] = useState(false);

  // Your name — hardcoded for now, will come from profile later
  const [senderName] = useState("Alex");

  const ws = useRef<WebSocket | null>(null);

  // Track if WebSocket is connected
  const [isConnected, setIsConnected] = useState(false);

  // Reference to the message list so we can auto-scroll
  const flatListRef = useRef<FlatList>(null);

  // ─── Connect to backend when screen loads ──────────────────────────────────
  useEffect(() => {
    try {
      // Use roomId from params, fall back to "default" if somehow missing
      const room = roomId ?? "default";
      ws.current = new WebSocket(`${WS_BASE}/chat/${room}`);

      ws.current.onopen = () => {
        setIsConnected(true);
        setConnected(true);
      };

      // When a message is received from someone else
      ws.current.onmessage = (event) => {
        const [sender, ...rest] = event.data.split(": ");
        const text = rest.join(": ");

        const newMessage: Message = {
          id: Date.now().toString(),
          sender: sender,
          text: text,
          isMe: false,  // message came from someone else
        };

        // Add it to the messages list
        setMessages((prev) => [...prev, newMessage]);
      };

      ws.current.onerror = (error) => {
        console.log("WebSocket error:", error);
        setIsConnected(false);
        setConnected(false);
      };

      ws.current.onclose = () => {
        setIsConnected(false);
        setConnected(false);
      };
    } catch (err) {
      console.log("Failed to connect to WebSocket:", err);
      setIsConnected(false);
      setConnected(false);
    }

    ws.current.onopen = () => setConnected(true);

    ws.current.onmessage = (event) => {
      // Messages arrive as "SenderName: message text"
      const [sender, ...rest] = event.data.split(": ");
      const text = rest.join(": ");

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          sender,
          text,
          isMe: false,
        },
      ]);
    };

    ws.current.onerror = () => setConnected(false);
    ws.current.onclose = () => setConnected(false);

    return () => ws.current?.close();
  }, [roomId]);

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

  // ─── UI ───────────────────────────────────────────────────────────────────

  return (
    <View style={styles.wrapper}>
      <Image source={require('../../assets/images/clouds.gif')} style={styles.cloudsImage} contentFit="cover" />
      <Image source={require('../../assets/images/farm.png')} style={styles.backgroundImage} contentFit="contain" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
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
    color: "#007AFF",
    fontWeight: "600",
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
    backgroundColor: "#007AFF",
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
    backgroundColor: "#007AFF",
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