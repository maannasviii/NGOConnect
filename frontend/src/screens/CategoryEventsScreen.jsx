import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, RefreshControl } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, CATEGORY_COLORS } from '../constants/colors.js';
import EventCard from '../components/EventCard.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { getEventsByCategory, getEvents } from '../services/eventService.js';

const CategoryEventsScreen = ({ route, navigation }) => {
  const { category, search } = route.params;
  const isSearch = !!search;
  const catConfig = category ? (CATEGORY_COLORS[category] || CATEGORY_COLORS.Environment) : CATEGORY_COLORS.Environment;
  const screenTitle = category || `Search: "${search}"`;
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchEvents = useCallback(async () => {
    try {
      let res;
      if (isSearch) {
        res = await getEvents({ search });
      } else {
        res = await getEventsByCategory(category);
      }
      setEvents(res.data.events || []);
    } catch (e) {
      console.log('CategoryEvents error:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [category, search, isSearch]);

  useEffect(() => { fetchEvents(); }, [fetchEvents]);

  const onRefresh = () => { setRefreshing(true); fetchEvents(); };

  return (
    <View style={styles.root}>
      {/* Hero Header */}
      <LinearGradient colors={catConfig.gradient} style={styles.hero}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Ionicons name={isSearch ? 'search' : catConfig.iconName} size={52} color={catConfig.text || COLORS.DARK} style={styles.heroIcon} />
        <Text style={[styles.heroTitle, { color: catConfig.text }]} numberOfLines={1}>{screenTitle}</Text>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{events.length} events</Text>
        </View>
      </LinearGradient>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <FlatList
          data={events}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => (
            <EventCard
              event={item}
              onPress={() => navigation.navigate('EventDetails', { eventId: item._id })}
              style={styles.card}
            />
          )}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.SAGE} />}
          ListEmptyComponent={
            <EmptyState
              iconName={isSearch ? 'search' : catConfig.iconName}
              message={isSearch ? `No events found matching "${search}"` : `No ${category?.toLowerCase()} events yet`}
            />
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.PRIMARY_BG },
  hero: {
    paddingTop: 56, paddingBottom: 32, paddingHorizontal: 20, alignItems: 'center',
    borderBottomLeftRadius: 28, borderBottomRightRadius: 28,
  },
  backBtn: { position: 'absolute', top: 56, left: 20 },
  backText: { fontSize: 15, fontWeight: '600', color: COLORS.TEXT_PRIMARY },
  heroIcon: { fontSize: 52, marginBottom: 8, marginTop: 24 },
  heroTitle: { fontSize: 26, fontWeight: '800', marginBottom: 10 },
  countBadge: {
    backgroundColor: 'rgba(255,255,255,0.6)', borderRadius: 20,
    paddingHorizontal: 14, paddingVertical: 5,
  },
  countText: { fontSize: 13, fontWeight: '600', color: COLORS.TEXT_PRIMARY },
  list: { padding: 20, paddingTop: 16 },
  card: {},
});

export default CategoryEventsScreen;
