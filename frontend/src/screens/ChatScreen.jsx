import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import messageService from '../services/messageService';

const MessageBubble = ({ item, isOwn }) => {
  const time = new Date(item.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

  return (
    <View style={[styles.bubbleRow, isOwn && styles.bubbleRowOwn]}>
      {!isOwn && (
        <View style={styles.bubbleAvatar}>
          {item.sender?.profileImage ? (
            <Image source={{ uri: item.sender.profileImage }} style={styles.bubbleAvatarImg} />
          ) : (
            <View style={styles.bubbleAvatarPlaceholder}>
              <Text style={styles.bubbleAvatarInitial}>{item.sender?.fullName?.[0] || '?'}</Text>
            </View>
          )}
        </View>
      )}
      <View style={[styles.bubble, isOwn ? styles.bubbleOwn : styles.bubbleOther]}>
        <Text style={[styles.bubbleText, isOwn && styles.bubbleTextOwn]}>{item.content}</Text>
        <View style={styles.bubbleMeta}>
          <Text style={[styles.bubbleTime, isOwn && styles.bubbleTimeOwn]}>{time}</Text>
          {isOwn && (
            <Ionicons
              name={item.read ? 'checkmark-done' : 'checkmark'}
              size={12}
              color={item.read ? '#D2E0D3' : 'rgba(255,255,255,0.6)'}
            />
          )}
        </View>
      </View>
    </View>
  );
};

export default function ChatScreen({ route, navigation }) {
  const { conversationId, otherUser } = route.params;
  const { user } = useAuth();
  const [activeConvId, setActiveConvId] = useState(conversationId);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [typing, setTyping] = useState(false); // UI only
  const flatListRef = useRef(null);

  const fetchMessages = useCallback(async (convId) => {
    if (!convId) return;
    try {
      const res = await messageService.getMessages(convId);
      setMessages(res.data.messages);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const initializeChat = async () => {
      if (activeConvId) {
        fetchMessages(activeConvId);
        return;
      }
      try {
        const res = await messageService.getOrCreateConversation(otherUser._id);
        setActiveConvId(res.data.conversation._id);
        fetchMessages(res.data.conversation._id);
      } catch (err) {
        console.error("Failed to initialize chat", err);
        setLoading(false);
      }
    };
    initializeChat();
  }, [activeConvId, otherUser, fetchMessages]);

  useEffect(() => {
    // Poll every 5s for new messages
    const interval = setInterval(() => {
      if (activeConvId) fetchMessages(activeConvId);
    }, 5000);
    return () => clearInterval(interval);
  }, [activeConvId, fetchMessages]);

  useEffect(() => {
    navigation.setOptions({
      title: otherUser?.fullName || 'Chat',
      headerBackTitle: 'Messages',
    });
  }, [otherUser]);

  const handleSend = async () => {
    const content = input.trim();
    if (!content || sending) return;

    setInput('');
    setSending(true);

    // Optimistic update
    const tempMsg = {
      _id: `temp_${Date.now()}`,
      conversation: activeConvId,
      sender: { _id: user._id, fullName: user.fullName, profileImage: user.profileImage },
      content,
      read: false,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, tempMsg]);

    try {
      const res = await messageService.sendMessage(activeConvId, content);
      setMessages((prev) =>
        prev.map((m) => (m._id === tempMsg._id ? res.data.message : m))
      );
    } catch (err) {
      // Remove optimistic message on failure
      setMessages((prev) => prev.filter((m) => m._id !== tempMsg._id));
      setInput(content);
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color="#97B3AE" style={{ marginTop: 40 }} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={90}
      >
        {/* Messages list */}
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => (
            <MessageBubble
              item={item}
              isOwn={item.sender?._id === user?._id || item.sender === user?._id}
            />
          )}
          contentContainerStyle={styles.messagesList}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
          ListEmptyComponent={
            <View style={styles.emptyChat}>
              <Text style={styles.emptyChatText}>Say hello to {otherUser?.fullName?.split(' ')[0]} 👋</Text>
            </View>
          }
        />

        {/* Typing indicator (UI only) */}
        {typing && (
          <View style={styles.typingRow}>
            <Text style={styles.typingText}>{otherUser?.fullName?.split(' ')[0]} is typing...</Text>
          </View>
        )}

        {/* Input bar */}
        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder="Type a message..."
            placeholderTextColor="#B0BEC5"
            multiline
            maxLength={2000}
          />
          <TouchableOpacity
            style={[styles.sendBtn, (!input.trim() || sending) && styles.sendBtnDisabled]}
            onPress={handleSend}
            disabled={!input.trim() || sending}
          >
            {sending ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Ionicons name="send" size={18} color="#FFFFFF" />
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAF8' },
  messagesList: { padding: 16, gap: 8, paddingBottom: 8 },
  bubbleRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginBottom: 8 },
  bubbleRowOwn: { flexDirection: 'row-reverse' },
  bubbleAvatar: {},
  bubbleAvatarImg: { width: 32, height: 32, borderRadius: 16 },
  bubbleAvatarPlaceholder: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#D2E0D3', justifyContent: 'center', alignItems: 'center' },
  bubbleAvatarInitial: { fontSize: 14, fontWeight: '700', color: '#97B3AE' },
  bubble: { maxWidth: '72%', borderRadius: 18, paddingHorizontal: 14, paddingVertical: 10 },
  bubbleOwn: { backgroundColor: '#97B3AE', borderBottomRightRadius: 4 },
  bubbleOther: { backgroundColor: '#FFFFFF', borderBottomLeftRadius: 4, elevation: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 2 },
  bubbleText: { fontSize: 15, color: '#2C3333', lineHeight: 20 },
  bubbleTextOwn: { color: '#FFFFFF' },
  bubbleMeta: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 4, justifyContent: 'flex-end' },
  bubbleTime: { fontSize: 11, color: '#7A8C8A' },
  bubbleTimeOwn: { color: 'rgba(255,255,255,0.7)' },
  typingRow: { paddingHorizontal: 20, paddingVertical: 4 },
  typingText: { fontSize: 12, color: '#97B3AE', fontStyle: 'italic' },
  inputBar: { flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 16, paddingVertical: 10, backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: '#E8EDEC', gap: 10 },
  input: { flex: 1, backgroundColor: '#F5F5F3', borderRadius: 22, paddingHorizontal: 16, paddingVertical: 10, fontSize: 15, color: '#2C3333', maxHeight: 100 },
  sendBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#97B3AE', justifyContent: 'center', alignItems: 'center' },
  sendBtnDisabled: { backgroundColor: '#D2E0D3' },
  emptyChat: { flex: 1, alignItems: 'center', paddingTop: 60 },
  emptyChatText: { fontSize: 15, color: '#7A8C8A' },
});
