import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import messageService from '../services/messageService';

const ConversationItem = ({ item, userId, onPress }) => {
  const other = item.otherParticipant;
  const unread = item.unreadCount || 0;
  const timeAgo = item.lastMessageAt
    ? formatTimeAgo(item.lastMessageAt)
    : '';

  return (
    <TouchableOpacity style={styles.convItem} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.avatar}>
        {other?.profileImage ? (
          <Image source={{ uri: other.profileImage }} style={styles.avatarImg} />
        ) : (
          <View style={styles.avatarPlaceholder}>
            <Text style={styles.avatarInitial}>
              {other?.fullName?.[0]?.toUpperCase() || '?'}
            </Text>
          </View>
        )}
        {unread > 0 && (
          <View style={styles.onlineDot} />
        )}
      </View>
      <View style={styles.convBody}>
        <View style={styles.convTop}>
          <Text style={[styles.convName, unread > 0 && styles.convNameBold]}>
            {other?.fullName || 'User'}
          </Text>
          <Text style={styles.convTime}>{timeAgo}</Text>
        </View>
        <View style={styles.convBottom}>
          <Text
            style={[styles.convLast, unread > 0 && styles.convLastBold]}
            numberOfLines={1}
          >
            {item.lastMessageText || 'Start a conversation 🌿'}
          </Text>
          {unread > 0 && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadText}>{unread > 9 ? '9+' : unread}</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const formatTimeAgo = (dateStr) => {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'now';
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;
  return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

export default function MessagesScreen({ navigation }) {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchConversations = useCallback(async () => {
    try {
      const res = await messageService.getConversations();
      setConversations(res.data.conversations);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchConversations();
    // Poll every 15s for new messages
    const interval = setInterval(fetchConversations, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleOpenChat = (conversation) => {
    navigation.navigate('Chat', {
      conversationId: conversation._id,
      otherUser: conversation.otherParticipant,
    });
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color="#97B3AE" style={{ marginTop: 40 }} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Messages</Text>
        <Ionicons name="create-outline" size={22} color="#97B3AE" />
      </View>

      {conversations.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>💬</Text>
          <Text style={styles.emptyTitle}>No messages yet</Text>
          <Text style={styles.emptySub}>Connect with NGOs and fellow volunteers through event pages</Text>
        </View>
      ) : (
        <FlatList
          data={conversations}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => (
            <ConversationItem
              item={item}
              userId={user?._id}
              onPress={() => handleOpenChat(item)}
            />
          )}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchConversations(); }} tintColor="#97B3AE" />
          }
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAF8' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#E8EDEC' },
  headerTitle: { fontSize: 22, fontWeight: '700', color: '#2C3333' },
  convItem: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14, backgroundColor: '#FFFFFF', gap: 14 },
  avatar: { position: 'relative' },
  avatarImg: { width: 52, height: 52, borderRadius: 26 },
  avatarPlaceholder: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#D2E0D3', justifyContent: 'center', alignItems: 'center' },
  avatarInitial: { fontSize: 20, fontWeight: '700', color: '#97B3AE' },
  onlineDot: { position: 'absolute', bottom: 2, right: 2, width: 12, height: 12, borderRadius: 6, backgroundColor: '#97B3AE', borderWidth: 2, borderColor: '#FFFFFF' },
  convBody: { flex: 1 },
  convTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  convName: { fontSize: 15, color: '#2C3333', fontWeight: '500' },
  convNameBold: { fontWeight: '700' },
  convTime: { fontSize: 12, color: '#B0BEC5' },
  convBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  convLast: { flex: 1, fontSize: 13, color: '#7A8C8A', marginRight: 8 },
  convLastBold: { color: '#2C3333', fontWeight: '600' },
  unreadBadge: { backgroundColor: '#97B3AE', borderRadius: 10, minWidth: 20, height: 20, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 5 },
  unreadText: { fontSize: 11, color: '#FFFFFF', fontWeight: '700' },
  separator: { height: 1, backgroundColor: '#F0F4F3', marginLeft: 86 },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40 },
  emptyIcon: { fontSize: 64, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: '#2C3333', marginBottom: 8 },
  emptySub: { fontSize: 14, color: '#7A8C8A', textAlign: 'center', lineHeight: 20 },
});
