import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import api from '../services/api';

const STATUS_META = {
  pending:   { label: 'Pending',   color: '#FFB74D', bg: '#FFF8E1', icon: '⏳' },
  confirmed: { label: 'Confirmed', color: '#66BB6A', bg: '#E8F5E9', icon: '✅' },
  attended:  { label: 'Attended',  color: '#42A5F5', bg: '#E3F2FD', icon: '🌟' },
  rejected:  { label: 'Rejected',  color: '#EF5350', bg: '#FFEBEE', icon: '❌' },
  cancelled: { label: 'Withdrawn', color: '#B0BEC5', bg: '#F5F5F5', icon: '↩️' },
};

const FILTERS = ['all', 'pending', 'confirmed', 'attended', 'rejected', 'cancelled'];

const ApplicationCard = ({ item, eventId, onUpdateStatus, navigation }) => {
  const status = STATUS_META[item.status] || STATUS_META.pending;
  const user = item.user;

  return (
    <View style={styles.card}>
      <View style={styles.cardBody}>
        <View style={styles.cardTop}>
          <View style={styles.userMeta}>
            {user?.profileImage ? (
              <Image source={{ uri: user.profileImage }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarText}>{user?.fullName?.[0] || '?'}</Text>
              </View>
            )}
            <View>
              <Text style={styles.cardTitle} numberOfLines={1}>{user?.fullName || 'User'}</Text>
              <Text style={styles.cardSub} numberOfLines={1}>{user?.email}</Text>
            </View>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
            <Text style={[styles.statusText, { color: status.color }]}>
              {status.icon} {status.label}
            </Text>
          </View>
        </View>

        <View style={styles.cardInfo}>
          <Text style={styles.infoText}>
            <Text style={styles.bold}>People: </Text>{item.numberOfPeople}
          </Text>
          <Text style={styles.infoText}>
            <Text style={styles.bold}>Date applied: </Text>
            {new Date(item.createdAt).toLocaleDateString()}
          </Text>
        </View>

        {item.status === 'pending' && (
          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={[styles.actionBtn, styles.rejectBtn]}
              onPress={() => onUpdateStatus(item._id, 'reject')}
            >
              <Text style={styles.rejectText}>Reject</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtn, styles.acceptBtn]}
              onPress={() => onUpdateStatus(item._id, 'accept')}
            >
              <Text style={styles.acceptText}>Accept</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
};

export default function NGOEventApplicationsScreen({ route, navigation }) {
  const { eventId, eventTitle } = route.params;
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');

  const fetchApplications = useCallback(async () => {
    try {
      const statusParam = activeFilter === 'all' ? '' : `?status=${activeFilter}`;
      const res = await api.get(`/ngo/events/${eventId}/applications${statusParam}`);
      setApplications(res.data.applications || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [eventId, activeFilter]);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      fetchApplications();
    }, [fetchApplications])
  );

  const handleUpdateStatus = (appId, action) => {
    Alert.alert(
      `${action === 'accept' ? 'Accept' : 'Reject'} Application`,
      `Are you sure you want to ${action} this application?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: action === 'accept' ? 'Accept' : 'Reject',
          style: action === 'accept' ? 'default' : 'destructive',
          onPress: async () => {
            try {
              await api.put(`/ngo/events/${eventId}/applications/${appId}/${action}`, {});
              fetchApplications(); // Refresh the list after action
            } catch (err) {
              Alert.alert('Error', `Could not ${action} application.`);
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      {/* Filter tabs */}
      <View>
        <FlatList
          data={FILTERS}
          keyExtractor={(f) => f}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
          renderItem={({ item: f }) => (
            <TouchableOpacity
              style={[styles.filterChip, activeFilter === f && styles.filterChipActive]}
              onPress={() => setActiveFilter(f)}
            >
              <Text style={[styles.filterText, activeFilter === f && styles.filterTextActive]}>
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#97B3AE" style={{ marginTop: 40 }} />
      ) : applications.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>📋</Text>
          <Text style={styles.emptyTitle}>No applications yet</Text>
          <Text style={styles.emptySub}>When volunteers apply for {eventTitle}, they will appear here.</Text>
        </View>
      ) : (
        <FlatList
          data={applications}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => (
            <ApplicationCard item={item} eventId={eventId} onUpdateStatus={handleUpdateStatus} navigation={navigation} />
          )}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchApplications(); }} tintColor="#97B3AE" />
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAF8' },
  filterRow: { paddingHorizontal: 16, paddingVertical: 12, gap: 8, alignItems: 'center' },
  filterChip: { paddingHorizontal: 16, height: 34, borderRadius: 17, backgroundColor: '#F0F4F3', borderWidth: 1, borderColor: '#E8EDEC', justifyContent: 'center', alignItems: 'center' },
  filterChipActive: { backgroundColor: '#97B3AE', borderColor: '#97B3AE' },
  filterText: { fontSize: 13, color: '#7A8C8A', fontWeight: '500' },
  filterTextActive: { color: '#FFFFFF', fontWeight: '600' },
  list: { padding: 16, gap: 12 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 16, overflow: 'hidden', elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4 },
  cardBody: { padding: 14 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  userMeta: { flexDirection: 'row', alignItems: 'center', flex: 1, paddingRight: 8 },
  avatar: { width: 40, height: 40, borderRadius: 20, marginRight: 10 },
  avatarPlaceholder: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#D2E0D3', justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  avatarText: { fontSize: 18, color: '#2C3333', fontWeight: 'bold' },
  cardTitle: { fontSize: 16, fontWeight: '600', color: '#2C3333' },
  cardSub: { fontSize: 12, color: '#7A8C8A' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  statusText: { fontSize: 12, fontWeight: '600' },
  cardInfo: { marginBottom: 12 },
  infoText: { fontSize: 13, color: '#2C3333', marginBottom: 2 },
  bold: { fontWeight: 'bold', color: '#7A8C8A' },
  actionsRow: { flexDirection: 'row', gap: 10 },
  actionBtn: { flex: 1, paddingVertical: 10, borderRadius: 20, alignItems: 'center', borderWidth: 1 },
  rejectBtn: { borderColor: '#EF5350', backgroundColor: '#FFEBEE' },
  rejectText: { color: '#EF5350', fontWeight: '600', fontSize: 14 },
  acceptBtn: { borderColor: '#66BB6A', backgroundColor: '#E8F5E9' },
  acceptText: { color: '#388E3C', fontWeight: '600', fontSize: 14 },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40 },
  emptyIcon: { fontSize: 64, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: '#2C3333', marginBottom: 8 },
  emptySub: { fontSize: 14, color: '#7A8C8A', textAlign: 'center', lineHeight: 20 },
});
