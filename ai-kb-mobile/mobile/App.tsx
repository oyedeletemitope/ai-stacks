import React, { useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  Button,
  ScrollView,
  StyleSheet,
} from "react-native";
import { uploadText, sendQuestion } from "./src/api";

type Message = {
  role: "user" | "assistant" | "system";
  text: string;
};

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState<null | "upload" | "chat">(null);

  async function handleUpload() {
    const text = input.trim();
    if (!text) return;
    setLoading("upload");
    try {
      await uploadText(text);
      setMessages((prev) => [
        ...prev,
        { role: "system", text: "Text uploaded and indexed." },
      ]);
      setInput("");
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "system", text: "Upload failed." },
      ]);
    } finally {
      setLoading(null);
    }
  }

  async function handleAsk() {
    const question = input.trim();
    if (!question) return;
    setLoading("chat");
    try {
      const result = await sendQuestion(question);
      setMessages((prev) => [
        ...prev,
        { role: "user", text: question },
        { role: "assistant", text: result.answer || "(no answer)" },
      ]);
      setInput("");
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "system", text: "Chat request failed." },
      ]);
    } finally {
      setLoading(null);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.chatContainer}>
        <ScrollView contentContainerStyle={styles.messages}>
          {messages.map((m, idx) => (
            <View
              key={idx}
              style={[
                styles.bubble,
                m.role === "user"
                  ? styles.userBubble
                  : m.role === "assistant"
                  ? styles.assistantBubble
                  : styles.systemBubble,
              ]}
            >
              <Text style={styles.bubbleRole}>{m.role.toUpperCase()}</Text>
              <Text>{m.text}</Text>
            </View>
          ))}
        </ScrollView>
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          placeholder="Type text to upload or a question..."
          value={input}
          onChangeText={setInput}
          style={styles.input}
          multiline
        />
        <View style={styles.buttonRow}>
          <Button
            title={loading === "upload" ? "Uploading..." : "Upload"}
            onPress={handleUpload}
            disabled={loading !== null}
          />
          <Button
            title={loading === "chat" ? "Asking..." : "Ask"}
            onPress={handleAsk}
            disabled={loading !== null}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#020617", padding: 16 },
  chatContainer: { flex: 1, marginBottom: 12 },
  messages: { paddingVertical: 8 },
  bubble: {
    padding: 8,
    borderRadius: 8,
    marginBottom: 8,
  },
  userBubble: {
    alignSelf: "flex-end",
    backgroundColor: "#2563eb",
  },
  assistantBubble: {
    alignSelf: "flex-start",
    backgroundColor: "#1f2937",
  },
  systemBubble: {
    alignSelf: "center",
    backgroundColor: "#111827",
  },
  bubbleRole: {
    fontSize: 10,
    fontWeight: "600",
    marginBottom: 2,
    color: "#e5e7eb",
  },
  inputContainer: {},
  input: {
    borderWidth: 1,
    borderColor: "#4b5563",
    borderRadius: 8,
    padding: 8,
    minHeight: 60,
    color: "#e5e7eb",
    marginBottom: 8,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
  },
});
