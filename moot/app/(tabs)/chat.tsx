import React, { useState, useEffect, useRef } from "react";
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

// ─── Types ───────────────────────────────────────────────────────────────────

// Defines what a message looks like
type Message = {
  id: string;       // unique ID for each message
  sender: string;   // who sent it
  text: string;     // the message content
  isMe: boolean;    // did I send this? (used for styling)
};

// ─── Main Component ──────────────────────────────────────────────────────────

export default function ChatScreen() {
  // Stores the list of messages
  const [messages, setMessages] = useState<Message[]>([]);

  // Stores what the user is currently typing
  const [input, setInput] = useState("");

  // Your name (hardcoded for now, will come from profile later)
  const [senderName] = useState("Alex");

  // Holds the WebSocket connection
  const ws = useRef<WebSocket | null>(null);

  // Track if WebSocket is connected
  const [isConnected, setIsConnected] = useState(false);

  // Reference to the message list so we can auto-scroll
  const flatListRef = useRef<FlatList>(null);

  // ─── Connect to backend when screen loads ──────────────────────────────────
  useEffect(() => {
    try {
      // Connect to your backend's chat room
      // room_id is the match ID — hardcoded to 1 for testing
      ws.current = new WebSocket("ws://localhost:8000/chat/1");

      ws.current.onopen = () => {
        setIsConnected(true);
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
      };

      ws.current.onclose = () => {
        setIsConnected(false);
      };
    } catch (err) {
      console.log("Failed to connect to WebSocket:", err);
      setIsConnected(false);
    }

    // Clean up connection when screen closes
    return () => {
      ws.current?.close();
    };
  }, []);

  // ─── Send a message ────────────────────────────────────────────────────────
  const sendMessage = () => {
    // Don't send empty messages
    if (!input.trim()) return;

    // Format: "Alex: Hello!"
    const messageText = `${senderName}: ${input}`;

    // Send to backend if connected (which forwards to other user)
    if (isConnected && ws.current) {
      ws.current.send(messageText);
    }

    // Also show it locally (your own message)
    const newMessage: Message = {
      id: Date.now().toString(),
      sender: senderName,
      text: input,
      isMe: true,   // I sent this
    };

    setMessages((prev) => [...prev, newMessage]);
    setInput(""); // clear the input box
  };

  // ─── Render each message ───────────────────────────────────────────────────
  const renderMessage = ({ item }: { item: Message }) => (
    <View style={[
      styles.messageBubble,
      item.isMe ? styles.myMessage : styles.theirMessage
    ]}>
      {/* Show sender name for their messages */}
      {!item.isMe && (
        <Text style={styles.senderName}>{item.sender}</Text>
      )}
      <Text style={styles.messageText}>{item.text}</Text>
    </View>
  );

  // ─── UI ───────────────────────────────────────────────────────────────────
  return (
    <View style={styles.wrapper}>
      <Image source={require('../../assets/images/clouds.gif')} style={styles.cloudsImage} contentFit="cover" />
      <Image source={require('../../assets/images/farm.png')} style={styles.backgroundImage} contentFit="contain"/>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        {/* Message list */}
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderMessage}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
          style={styles.messageList}
        />

        {/* Input bar at the bottom */}
        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder="Type a message..."
          onSubmitEditing={sendMessage}
        />
        <TouchableOpacity style={styles.sendButton} onPress={sendMessage}>
          <Text style={styles.sendButtonText}>Send</Text>
        </TouchableOpacity>
      </View>
      </KeyboardAvoidingView>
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
  messageList: {
    flex: 1,
    padding: 16,
  },
  messageBubble: {
    maxWidth: "75%",
    padding: 10,
    borderRadius: 12,
    marginBottom: 8,
  },
  myMessage: {
    backgroundColor: "#007AFF",   // blue for your messages
    alignSelf: "flex-end",        // appears on the right
  },
  theirMessage: {
    backgroundColor: "#ffffff",   // white for their messages
    alignSelf: "flex-start",      // appears on the left
  },
  senderName: {
    fontSize: 11,
    color: "#888",
    marginBottom: 2,
  },
  messageText: {
    fontSize: 15,
    color: "#000",
  },
  inputBar: {
    flexDirection: "row",
    padding: 10,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#ddd",
  },
  input: {
    flex: 1,
    backgroundColor: "#f0f0f0",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    fontSize: 15,
    marginRight: 8,
  },
  sendButton: {
    backgroundColor: "#007AFF",
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 8,
    justifyContent: "center",
  },
  sendButtonText: {
    color: "#fff",
    fontWeight: "bold",
  },
});