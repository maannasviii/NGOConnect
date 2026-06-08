import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, ActivityIndicator, Alert, RefreshControl, TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import api from '../services/api';

const CATEGORY_COLORS = {
  Environment: '#A5D6A7', Social: '#F48FB1',
  Cleanliness: '#90CAF9', Awareness: '#CE93D8', Donation: '#FFAB91',
};

export default function AdminEventsScreen({ navigation }) {
  const [events, setEvents]       = useState([]);
  const [loading, setLoading]     = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch]       = useState('');
  const [page, setPage]           = useState(1);
  const [hasMore, setHasMore]     = useState(true);

  const fetchEvents = useCallback(async (reset = false) => {
    try {
      const p = reset ? 1 : page;
      const res = await api.get(`/admin/events?page=${p}&limit=15&search=${search}`);
      const { events: newEvents, totalPages } = res.data;
      setEvents(reset ? newEvents : (prev) => [...prev, ...newEvents]);
      setPage(reset ? 2 : p + 1);
      setHasMore(p < totalPages);
    } catch (err) { console.error(err); }
    finally { setLoading(false); setRefreshing(false); }
  }, [page, search]);

  useEffect(() => { setLoading(true); fetchEvents(true); }, [search]);

  const handleDelete = (id, title) => {
    Alert.alert('Delete Event', `Delete "${title}"? This will also remove all registrations.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        await api.delete(`/admin/events/${id}`);
        setEvents((prev) => prev.filter((e) => e._id !== id));
      }},
    ]);
  };

  const handleToggleFeature = async (event) => {
    const update = { isFeatured: !event.isFeatured };
    await api.put(`/admin/events/${event._id}/feature`, update);
    setEvents((prev) => prev.map((e) => e._id === event._id ? { ...e, ...update } : e));
  };

  const handleToggleHighlight = async (event) => {
    const update = { isHighlighted: !event.isHighlighted };
    await api.put(`/admin/events/${event._id}/feature`, update);
    setEvents((prev) => prev.map((e) => e._id === event._id ? { ...e, ...update } : e));
  };

  const renderEvent = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <View style={[styles.catBadge, { backgroundColor: (CATEGORY_COLORS[item.category] || '#D2E0D3') + '40' }]}>
          <Text style={[styles.catText, { color: CATEGORY_COLORS[item.category] || '#97B3AE' }]}>{item.category}</Text>
        </View>
        <View style={styles.cardActions}>
          <TouchableOpacity onPress={() => handleToggleHighlight(item)} style={styles.actionBtn}>
            <Ionicons name={item.isHighlighted ? 'star' : 'star-outline'} size={18} color={item.isHighlighted ? '#FFD700' : '#B0BEC5'} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => handleToggleFeature(item)} style={styles.actionBtn}>
            <Ionicons name={item.isFeatured ? 'ribbon' : 'ribbon-outline'} size={18} color={item.isFeatured ? '#97B3AE' : '#B0BEC5'} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => handleDelete(item._id, item.title)} style={styles.actionBtn}>
            <Ionicons name="trash-outline" size={18} color="#F48FB1" />
          </TouchableOpacity>
        </View>
      </View>
      <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
      <Text style={styles.cardOrg}>{item.organizer?.name || 'Unknown Org'}</Text>
      <View style={styles.cardMeta}>
        <Text style={styles.cardMetaText}>📅 {new Date(item.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</Text>
        <Text style={styles.cardMetaText}>👥 {item.participantCount || 0}/{item.capacity || '?'}</Text>
        <Text style={styles.cardMetaText}>💺 {item.spotsLeft} left</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#2C3333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>All Events</Text>
        <View style={{ width: 32 }} />
      </View>

      <View style={styles.searchBar}>
        <Ionicons name="search-outline" size={18} color="#7A8C8A" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search events..."
          placeholderTextColor="#B0BEC5"
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {loading ? <ActivityIndicator size="large" color="#97B3AE" style={{ marginTop: 40 }} /> : (
        <FlatList
          data={events}
          keyExtractor={(item) => item._id}
          renderItem={renderEvent}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchEvents(true); }} tintColor="#97B3AE" />}
          onEndReached={() => hasMore && fetchEvents(false)}
          onEndReachedThreshold={0.4}
          ListEmptyComponent={<View style={styles.empty}><Text style={styles.emptyText}>No events found</Text></View>}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAF8' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#E8EDEC' },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#2C3333' },
  searchBar: { flexDirection: 'row', alignItems: 'center', margin: 16, backgroundColor: '#FFFFFF', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, gap: 8, elevation: 1 },
  searchInput: { flex: 1, fontSize: 15, color: '#2C3333' },
  list: { paddingHorizontal: 16, gap: 12, paddingBottom: 20 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  catBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  catText: { fontSize: 12, fontWeight: '600' },
  cardActions: { flexDirection: 'row', gap: 6 },
  actionBtn: { padding: 4 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#2C3333', marginBottom: 4 },
  cardOrg: { fontSize: 13, color: '#97B3AE', marginBottom: 8 },
  cardMeta: { flexDirection: 'row', gap: 12, flexWrap: 'wrap' },
  cardMetaText: { fontSize: 12, color: '#7A8C8A' },
  empty: { paddingTop: 60, alignItems: 'center' },
  emptyText: { fontSize: 15, color: '#7A8C8A' },
});
