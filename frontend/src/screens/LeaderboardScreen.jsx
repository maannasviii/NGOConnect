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
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import leaderboardService from '../services/leaderboardService';

const RANK_COLORS = ['#FFD700', '#C0C0C0', '#CD7F32'];
const RANK_EMOJIS = ['🥇', '🥈', '🥉'];
const TABS = [
  { key: 'hours',  label: '⏱ Hours',  field: 'totalHoursVolunteered', unit: 'hrs' },
  { key: 'events', label: '🎪 Events', field: 'totalEventsAttended',   unit: 'events' },
  { key: 'donations', label: '💝 Donors', field: 'totalDonated', unit: '₹' },
];

const LeaderboardRow = ({ item, tab, currentUserId }) => {
  const isMe = item._id === currentUserId;
  const tabMeta = TABS.find((t) => t.key === tab);
  const value = item[tabMeta.field] || 0;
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
        <Text style={styles.badges}>{item.badges?.length || 0} badges 🏅</Text>
      </View>
      <Text style={styles.value}>
        {tab === 'donations' ? `₹${value.toLocaleString('en-IN')}` : `${value} ${tabMeta.unit}`}
      </Text>
    </View>
  );
};

export default function LeaderboardScreen() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('hours');
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchLeaderboard = useCallback(async () => {
    try {
      const res = await leaderboardService.getLeaderboard(activeTab, 20);
      setLeaderboard(res.data.leaderboard);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [activeTab]);

  useEffect(() => {
    setLoading(true);
    fetchLeaderboard();
  }, [activeTab]);

  const top3 = leaderboard.slice(0, 3);
  const rest = leaderboard.slice(3);

  return (
    <SafeAreaView style={styles.container}>
      {/* Hero banner */}
      <LinearGradient colors={['#2E4057', '#97B3AE']} style={styles.hero}>
        <Text style={styles.heroTitle}>🏆 Leaderboard</Text>
        <Text style={styles.heroSub}>Top volunteers making an impact</Text>
      </LinearGradient>

      {/* Tab selector */}
      <View style={styles.tabs}>
        {TABS.map((t) => (
          <TouchableOpacity
            key={t.key}
            style={[styles.tab, activeTab === t.key && styles.tabActive]}
            onPress={() => setActiveTab(t.key)}
          >
            <Text style={[styles.tabText, activeTab === t.key && styles.tabTextActive]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#97B3AE" style={{ marginTop: 40 }} />
      ) : leaderboard.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>🌱</Text>
          <Text style={styles.emptyTitle}>No data yet</Text>
          <Text style={styles.emptySub}>Be the first to climb the leaderboard!</Text>
        </View>
      ) : (
        <FlatList
          data={leaderboard}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => (
            <LeaderboardRow item={item} tab={activeTab} currentUserId={user?._id} />
          )}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchLeaderboard(); }} tintColor="#97B3AE" />
          }
          ListHeaderComponent={
            leaderboard.length > 0 ? (
              <Text style={styles.listHeader}>Top 20 Volunteers</Text>
            ) : null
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
  list: { padding: 16, gap: 8 },
  listHeader: { fontSize: 13, color: '#7A8C8A', marginBottom: 8, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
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
  badges: { fontSize: 12, color: '#7A8C8A', marginTop: 2 },
  value: { fontSize: 15, fontWeight: '700', color: '#97B3AE' },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40 },
  emptyIcon: { fontSize: 64, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: '#2C3333', marginBottom: 8 },
  emptySub: { fontSize: 14, color: '#7A8C8A', textAlign: 'center' },
});
