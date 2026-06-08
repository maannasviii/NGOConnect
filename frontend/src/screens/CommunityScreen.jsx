import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  ActivityIndicator, RefreshControl, Image, TextInput, Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const RANK_EMOJIS = ['🥇', '🥈', '🥉'];

const LeaderboardRow = ({ item, currentUserId, isFriend, isPending, onAction, onChat }) => {
  const isMe = item._id === currentUserId;
  const isTop3 = item.rank <= 3;

  return (
    <View style={[styles.row, isMe && styles.rowMe, isTop3 && styles.rowTop]}>
      <View style={styles.rankCell}>
        {isTop3 ? (
          <Text style={styles.rankEmoji}>{RANK_EMOJIS[item.rank - 1]}</Text>
        ) : (
          <Text style={styles.rankNum}>{item.rank}</Text>
        )}
      </View>
      
      {item.profileImage ? (
        <Image source={{ uri: item.profileImage }} style={styles.avatar} />
      ) : (
        <View style={styles.avatarPlaceholder}>
          <Text style={styles.avatarInitial}>{item.fullName?.[0]?.toUpperCase()}</Text>
        </View>
      )}

      <View style={styles.nameCell}>
        <Text style={styles.name} numberOfLines={1}>
          {item.fullName} {isMe ? '(You)' : ''}
        </Text>
        <Text style={styles.level}>{item.level} • {Math.round(item.impactScore)} pts</Text>
      </View>

      {!isMe && (
        <TouchableOpacity 
          style={[styles.actionBtn, isPending && { backgroundColor: '#FFF3E0' }]} 
          onPress={() => isFriend ? onChat(item) : !isPending && onAction(item)}
          disabled={isPending && !isFriend}
        >
          <Text style={styles.actionIcon}>{isFriend ? '💬' : isPending ? '⏳' : '➕'}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

export default function CommunityScreen({ navigation }) {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('leaderboard'); // 'leaderboard' or 'activity'
  const [leaderboard, setLeaderboard] = useState([]);
  const [activity, setActivity] = useState([]);
  const [friends, setFriends] = useState([]);
  const [pendingSent, setPendingSent] = useState([]);
  const [pendingReceived, setPendingReceived] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  // For leaderboard city filter
  const [searchCity, setSearchCity] = useState(user?.city || '');
  const [appliedCity, setAppliedCity] = useState(user?.city || '');

  const fetchLeaderboard = useCallback(async (city = '') => {
    try {
      const res = await api.get(`/community/leaderboard?city=${city}`);
      setLeaderboard(res.data.leaderboard);
    } catch (err) {
      console.error('Leaderboard error', err);
    }
  }, []);

  const fetchFriends = useCallback(async () => {
    try {
      const res = await api.get('/community/friends');
      setFriends(res.data.friends.map(f => f._id));
      setPendingSent(res.data.pendingSent.map(f => f._id));
      setPendingReceived(res.data.pendingReceived);
    } catch (err) {
      console.error('Friends fetch error', err);
    }
  }, []);

  const fetchActivity = useCallback(async () => {
    try {
      const res = await api.get('/community/activity');
      setActivity(res.data.activity);
    } catch (err) {
      console.error('Activity error', err);
    }
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    await fetchFriends();
    if (activeTab === 'leaderboard') {
      await fetchLeaderboard(appliedCity);
    } else {
      await fetchActivity();
    }
    setLoading(false);
    setRefreshing(false);
  }, [activeTab, appliedCity, fetchLeaderboard, fetchActivity, fetchFriends]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleApplyFilter = () => {
    setAppliedCity(searchCity.trim());
  };

  const handleSendRequest = async (targetUser) => {
    try {
      await api.post(`/community/request/${targetUser._id}`);
      Alert.alert('Sent!', `Friend request sent to ${targetUser.fullName}`);
      fetchFriends();
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Could not send request');
    }
  };

  const handleAcceptRequest = async (targetUser) => {
    try {
      await api.put(`/community/accept/${targetUser._id}`);
      Alert.alert('Accepted!', `You are now friends with ${targetUser.fullName}`);
      fetchFriends();
    } catch (err) {
      Alert.alert('Error', 'Could not accept request');
    }
  };

  const handleRejectRequest = async (targetUser) => {
    try {
      await api.put(`/community/reject/${targetUser._id}`);
      fetchFriends();
    } catch (err) {
      Alert.alert('Error', 'Could not reject request');
    }
  };

  const renderActivityItem = ({ item }) => (
    <View style={styles.activityCard}>
      {item.user.profileImage ? (
        <Image source={{ uri: item.user.profileImage }} style={styles.activityAvatar} />
      ) : (
        <View style={styles.activityAvatarPlaceholder}>
          <Text style={styles.avatarInitial}>{item.user.fullName?.[0]}</Text>
        </View>
      )}
      <View style={styles.activityContent}>
        <Text style={styles.activityText}>
          <Text style={{ fontWeight: '700' }}>{item.user.fullName}</Text> {item.action}{' '}
          <Text style={{ fontWeight: '600', color: '#97B3AE' }}>{item.target}</Text>
        </Text>
        <Text style={styles.activityTime}>
          {new Date(item.date).toLocaleDateString()} at {new Date(item.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient colors={['#2E4057', '#97B3AE']} style={styles.hero}>
        <Text style={styles.heroTitle}>🌍 Community</Text>
        <Text style={styles.heroSub}>Connect locally. Make an impact globally.</Text>
      </LinearGradient>

      <View style={styles.tabs}>
        <TouchableOpacity style={[styles.tab, activeTab === 'leaderboard' && styles.tabActive]} onPress={() => setActiveTab('leaderboard')}>
          <Text style={[styles.tabText, activeTab === 'leaderboard' && styles.tabTextActive]}>🏆 Leaderboard</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, activeTab === 'activity' && styles.tabActive]} onPress={() => setActiveTab('activity')}>
          <Text style={[styles.tabText, activeTab === 'activity' && styles.tabTextActive]}>👥 Friends Activity</Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'leaderboard' && (
        <View style={styles.filterRow}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search by Name or City"
            value={searchCity}
            onChangeText={setSearchCity}
            onSubmitEditing={handleApplyFilter}
            returnKeyType="search"
          />
          <TouchableOpacity style={styles.searchBtn} onPress={handleApplyFilter}>
            <Text style={styles.searchBtnText}>Apply</Text>
          </TouchableOpacity>
        </View>
      )}

      {loading ? (
        <ActivityIndicator size="large" color="#97B3AE" style={{ marginTop: 40 }} />
      ) : activeTab === 'leaderboard' ? (
        <FlatList
          data={leaderboard}
          keyExtractor={(item) => item._id}
          ListHeaderComponent={
            pendingReceived.length > 0 && (
              <View style={styles.requestsContainer}>
                <Text style={styles.requestsTitle}>Friend Requests</Text>
                <FlatList
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  data={pendingReceived}
                  keyExtractor={item => item._id}
                  renderItem={({ item }) => (
                    <View style={styles.requestCard}>
                      <View style={styles.requestAvatarPlaceholder}>
                        <Text style={styles.avatarInitial}>{item.fullName?.[0]?.toUpperCase()}</Text>
                      </View>
                      <Text style={styles.requestName} numberOfLines={1}>{item.fullName.split(' ')[0]}</Text>
                      <View style={styles.requestActions}>
                        <TouchableOpacity style={[styles.reqBtn, styles.reqAccept]} onPress={() => handleAcceptRequest(item)}>
                          <Text style={styles.reqBtnText}>✅</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.reqBtn, styles.reqReject]} onPress={() => handleRejectRequest(item)}>
                          <Text style={styles.reqBtnText}>❌</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  )}
                  contentContainerStyle={styles.requestsList}
                />
              </View>
            )
          }
          renderItem={({ item }) => (
            <LeaderboardRow 
              item={item} 
              currentUserId={user?._id} 
              isFriend={friends.includes(item._id)}
              isPending={pendingSent.includes(item._id)}
              onAction={handleSendRequest} 
              onChat={(targetUser) => navigation.navigate('Chat', { otherUser: targetUser })}
            />
          )}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData(); }} tintColor="#97B3AE" />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>🏙️</Text>
              <Text style={styles.emptyTitle}>No users found</Text>
              <Text style={styles.emptySub}>Try searching for a different city.</Text>
            </View>
          }
        />
      ) : (
        <FlatList
          data={activity}
          keyExtractor={(item) => item._id}
          renderItem={renderActivityItem}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData(); }} tintColor="#97B3AE" />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>📭</Text>
              <Text style={styles.emptyTitle}>Quiet here...</Text>
              <Text style={styles.emptySub}>Add friends from the leaderboard to see their volunteering activity here!</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAF8' },
  hero: { paddingHorizontal: 20, paddingVertical: 24 },
  heroTitle: { fontSize: 26, fontWeight: '800', color: '#FFFFFF', marginBottom: 4 },
  heroSub: { fontSize: 14, color: 'rgba(255,255,255,0.8)' },
  tabs: { flexDirection: 'row', backgroundColor: '#FFFFFF', paddingHorizontal: 16, paddingVertical: 10, gap: 8, borderBottomWidth: 1, borderBottomColor: '#E8EDEC' },
  tab: { flex: 1, paddingVertical: 8, borderRadius: 20, alignItems: 'center', backgroundColor: '#F0F4F3' },
  tabActive: { backgroundColor: '#97B3AE' },
  tabText: { fontSize: 13, color: '#7A8C8A', fontWeight: '500' },
  tabTextActive: { color: '#FFFFFF', fontWeight: '700' },
  
  filterRow: { flexDirection: 'row', padding: 16, gap: 10, backgroundColor: '#FAFAF8' },
  searchInput: { flex: 1, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E8EDEC', borderRadius: 10, paddingHorizontal: 14, height: 44, fontSize: 14 },
  searchBtn: { backgroundColor: '#2E4057', justifyContent: 'center', paddingHorizontal: 16, borderRadius: 10, height: 44 },
  searchBtnText: { color: '#FFF', fontWeight: '700', fontSize: 14 },

  requestsContainer: { backgroundColor: '#F0F8F6', paddingVertical: 12, marginBottom: 12, borderRadius: 14, marginHorizontal: 16, marginTop: 16 },
  requestsTitle: { fontSize: 14, fontWeight: '700', color: '#2C3333', marginLeft: 16, marginBottom: 8 },
  requestsList: { paddingHorizontal: 12, gap: 10 },
  requestCard: { backgroundColor: '#FFFFFF', padding: 12, borderRadius: 12, alignItems: 'center', width: 100, elevation: 2, shadowOpacity: 0.05, shadowRadius: 3 },
  requestAvatarPlaceholder: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#D2E0D3', justifyContent: 'center', alignItems: 'center', marginBottom: 6 },
  requestName: { fontSize: 12, fontWeight: '600', color: '#2C3333', marginBottom: 8 },
  requestActions: { flexDirection: 'row', gap: 6 },
  reqBtn: { width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F0F4F3' },
  reqAccept: { backgroundColor: '#E8F5E9' },
  reqReject: { backgroundColor: '#FFEBEE' },
  reqBtnText: { fontSize: 12 },

  list: { padding: 16, gap: 8 },
  
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 14, padding: 14, gap: 12, elevation: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 3 },
  rowMe: { borderWidth: 2, borderColor: '#97B3AE', backgroundColor: '#F0F8F6' },
  rowTop: { elevation: 3, shadowOpacity: 0.08 },
  rankCell: { width: 32, alignItems: 'center' },
  rankEmoji: { fontSize: 22 },
  rankNum: { fontSize: 16, fontWeight: '700', color: '#7A8C8A' },
  avatar: { width: 44, height: 44, borderRadius: 22 },
  avatarPlaceholder: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#D2E0D3', justifyContent: 'center', alignItems: 'center' },
  avatarInitial: { fontSize: 18, fontWeight: '700', color: '#97B3AE' },
  nameCell: { flex: 1 },
  name: { fontSize: 15, fontWeight: '600', color: '#2C3333' },
  level: { fontSize: 12, color: '#7A8C8A', marginTop: 2, fontWeight: '500' },
  actionBtn: { backgroundColor: '#F0F4F3', padding: 10, borderRadius: 20 },
  actionIcon: { fontSize: 14 },

  activityCard: { flexDirection: 'row', backgroundColor: '#FFFFFF', borderRadius: 14, padding: 16, elevation: 1, gap: 12, marginBottom: 8 },
  activityAvatar: { width: 40, height: 40, borderRadius: 20 },
  activityAvatarPlaceholder: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#D2E0D3', justifyContent: 'center', alignItems: 'center' },
  activityContent: { flex: 1, justifyContent: 'center' },
  activityText: { fontSize: 14, color: '#2C3333', lineHeight: 20 },
  activityTime: { fontSize: 11, color: '#B0BEC5', marginTop: 4 },

  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40, paddingTop: 60 },
  emptyIcon: { fontSize: 64, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: '#2C3333', marginBottom: 8 },
  emptySub: { fontSize: 14, color: '#7A8C8A', textAlign: 'center' },
});
