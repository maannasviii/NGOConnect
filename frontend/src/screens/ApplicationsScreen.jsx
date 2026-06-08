import React, { useState, useEffect, useCallback } from 'react';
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
import { Ionicons } from '@expo/vector-icons';
import applicationService from '../services/applicationService';

const STATUS_META = {
  pending:   { label: 'Pending',   color: '#FFB74D', bg: '#FFF8E1', icon: '⏳' },
  confirmed: { label: 'Confirmed', color: '#66BB6A', bg: '#E8F5E9', icon: '✅' },
  attended:  { label: 'Attended',  color: '#42A5F5', bg: '#E3F2FD', icon: '🌟' },
  rejected:  { label: 'Rejected',  color: '#EF5350', bg: '#FFEBEE', icon: '❌' },
  cancelled: { label: 'Withdrawn', color: '#B0BEC5', bg: '#F5F5F5', icon: '↩️' },
};

const FILTERS = ['all', 'pending', 'confirmed', 'attended', 'rejected', 'cancelled'];

const ApplicationCard = ({ item, onWithdraw, navigation }) => {
  const status = STATUS_META[item.status] || STATUS_META.pending;
  const event = item.event;
  const eventDate = event?.date ? new Date(event.date).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric'
  }) : '—';

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('EventDetails', { eventId: event?._id })}
      activeOpacity={0.85}
    >
      {event?.imageUrl ? (
        <Image source={{ uri: event.imageUrl }} style={styles.cardImage} />
      ) : (
        <View style={[styles.cardImage, styles.cardImagePlaceholder]}>
          <Text style={{ fontSize: 28 }}>🌿</Text>
        </View>
      )}
      <View style={styles.cardBody}>
        <View style={styles.cardTop}>
          <Text style={styles.cardTitle} numberOfLines={2}>{event?.title || 'Event'}</Text>
          <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
            <Text style={[styles.statusText, { color: status.color }]}>
              {status.icon} {status.label}
            </Text>
          </View>
        </View>
        <View style={styles.cardMeta}>
          <Ionicons name="calendar-outline" size={13} color="#7A8C8A" />
          <Text style={styles.cardMetaText}>{eventDate}</Text>
        </View>
        {event?.location?.name && (
          <View style={styles.cardMeta}>
            <Ionicons name="location-outline" size={13} color="#7A8C8A" />
            <Text style={styles.cardMetaText} numberOfLines={1}>{event.location.name}</Text>
          </View>
        )}
        {event?.organizer?.name && (
          <View style={styles.cardMeta}>
            <Ionicons name="people-outline" size={13} color="#97B3AE" />
            <Text style={[styles.cardMetaText, { color: '#97B3AE' }]}>{event.organizer.name}</Text>
          </View>
        )}
        {['pending', 'confirmed'].includes(item.status) && (
          <TouchableOpacity
            style={styles.withdrawBtn}
            onPress={() => onWithdraw(item._id)}
          >
            <Text style={styles.withdrawText}>Withdraw</Text>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
};

export default function ApplicationsScreen({ navigation }) {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');

  const fetchApplications = useCallback(async () => {
    try {
      const status = activeFilter === 'all' ? undefined : activeFilter;
      const res = await applicationService.getMyApplications(status);
      setApplications(res.data.applications);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [activeFilter]);

  useEffect(() => {
    setLoading(true);
    fetchApplications();
  }, [activeFilter]);

  const handleWithdraw = (id) => {
    Alert.alert(
      'Withdraw Application',
      'Are you sure you want to withdraw this application?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Withdraw',
          style: 'destructive',
          onPress: async () => {
            try {
              await applicationService.withdrawApplication(id);
              setApplications((prev) =>
                prev.map((a) => (a._id === id ? { ...a, status: 'cancelled' } : a))
              );
            } catch (err) {
              Alert.alert('Error', 'Could not withdraw application. Try again.');
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Applications</Text>
        <Text style={styles.headerSub}>{applications.length} application{applications.length !== 1 ? 's' : ''}</Text>
      </View>

      {/* Filter tabs */}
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

      {loading ? (
        <ActivityIndicator size="large" color="#97B3AE" style={{ marginTop: 40 }} />
      ) : applications.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>📋</Text>
          <Text style={styles.emptyTitle}>No applications yet</Text>
          <Text style={styles.emptySub}>Browse events and register to see your applications here</Text>
          <TouchableOpacity style={styles.exploreBtn} onPress={() => navigation.navigate('HomeTab')}>
            <Text style={styles.exploreBtnText}>Explore Events 🌿</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={applications}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => (
            <ApplicationCard item={item} onWithdraw={handleWithdraw} navigation={navigation} />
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
  header: { paddingHorizontal: 20, paddingVertical: 16, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#E8EDEC' },
  headerTitle: { fontSize: 22, fontWeight: '700', color: '#2C3333' },
  headerSub: { fontSize: 13, color: '#7A8C8A', marginTop: 2 },
  filterRow: { paddingHorizontal: 16, paddingVertical: 12, gap: 8, alignItems: 'center' },
  filterChip: { paddingHorizontal: 16, height: 34, borderRadius: 17, backgroundColor: '#F0F4F3', borderWidth: 1, borderColor: '#E8EDEC', justifyContent: 'center', alignItems: 'center' },
  filterChipActive: { backgroundColor: '#97B3AE', borderColor: '#97B3AE' },
  filterText: { fontSize: 13, color: '#7A8C8A', fontWeight: '500' },
  filterTextActive: { color: '#FFFFFF', fontWeight: '600' },
  list: { padding: 16, gap: 12 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 16, overflow: 'hidden', elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4 },
  cardImage: { width: '100%', height: 140 },
  cardImagePlaceholder: { backgroundColor: '#D2E0D3', justifyContent: 'center', alignItems: 'center' },
  cardBody: { padding: 14 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10, gap: 8 },
  cardTitle: { flex: 1, fontSize: 16, fontWeight: '600', color: '#2C3333' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  statusText: { fontSize: 12, fontWeight: '600' },
  cardMeta: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 4 },
  cardMetaText: { fontSize: 13, color: '#7A8C8A' },
  withdrawBtn: { marginTop: 10, paddingVertical: 8, borderRadius: 20, borderWidth: 1.5, borderColor: '#F48FB1', alignItems: 'center' },
  withdrawText: { fontSize: 13, color: '#F48FB1', fontWeight: '600' },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40 },
  emptyIcon: { fontSize: 64, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: '#2C3333', marginBottom: 8 },
  emptySub: { fontSize: 14, color: '#7A8C8A', textAlign: 'center', lineHeight: 20, marginBottom: 24 },
  exploreBtn: { backgroundColor: '#97B3AE', paddingHorizontal: 28, paddingVertical: 12, borderRadius: 24 },
  exploreBtnText: { color: '#FFFFFF', fontWeight: '600', fontSize: 15 },
});
