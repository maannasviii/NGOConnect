import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  ActivityIndicator, RefreshControl, Alert, Platform, TextInput
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import api from '../services/api';

const DISTANCE_FILTERS = [
  { label: '5 km',  value: 5 },
  { label: '10 km', value: 10 },
  { label: '25 km', value: 25 },
  { label: '50 km', value: 50 },
];

const CATEGORY_COLORS = {
  Environment: '#A5D6A7', Social: '#F48FB1',
  Cleanliness: '#90CAF9', Awareness: '#CE93D8', Donation: '#FFAB91',
};

// Calculate distance between two coords in km (Haversine)
const getDistanceKm = (lat1, lng1, lat2, lng2) => {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const EventRow = ({ item, distance, onPress }) => (
  <TouchableOpacity style={styles.eventCard} onPress={onPress} activeOpacity={0.85}>
    <View style={[styles.catDot, { backgroundColor: CATEGORY_COLORS[item.category] || '#D2E0D3' }]} />
    <View style={styles.eventInfo}>
      <Text style={styles.eventTitle} numberOfLines={1}>{item.title}</Text>
      <Text style={styles.eventOrg}>{item.organizer?.name || '—'}</Text>
      <View style={styles.eventMeta}>
        <Ionicons name="calendar-outline" size={12} color="#7A8C8A" />
        <Text style={styles.eventMetaText}>
          {new Date(item.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
        </Text>
        <Ionicons name="location-outline" size={12} color="#7A8C8A" style={{ marginLeft: 8 }} />
        <Text style={styles.eventMetaText} numberOfLines={1}>{item.location?.name || '—'}</Text>
      </View>
    </View>
    <View style={styles.distanceBadge}>
      <Text style={styles.distanceText}>{distance.toFixed(1)} km</Text>
    </View>
  </TouchableOpacity>
);

export default function NearbyEventsScreen({ navigation }) {
  const [location, setLocation]           = useState(null);
  const [locationError, setLocationError] = useState(null);
  const [events, setEvents]               = useState([]);
  const [filtered, setFiltered]           = useState([]);
  const [loading, setLoading]             = useState(true);
  const [refreshing, setRefreshing]       = useState(false);
  const [activeDistance, setActiveDistance] = useState(10);
  const [showMap, setShowMap]             = useState(false);
  const [searchQuery, setSearchQuery]     = useState('');
  const [geocoding, setGeocoding]         = useState(false);

  const requestLocation = useCallback(async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocationError('Location permission is required to find nearby events.');
        setLoading(false);
        return;
      }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setLocation(loc.coords);
      return loc.coords;
    } catch (err) {
      setLocationError('Could not get your location. Please try again.');
      setLoading(false);
    }
  }, []);

  const fetchEvents = useCallback(async (coords) => {
    try {
      const res = await api.get('/events?limit=100');
      const all = res.data.events || [];
      // Only include events that have valid coordinates
      const withCoords = all.filter((e) => (e.location?.lat && e.location?.lng) || (e.location?.coordinates?.lat && e.location?.coordinates?.lng));
      setEvents(withCoords);
      filterByDistance(withCoords, coords, activeDistance);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [activeDistance]);

  const filterByDistance = (evts, coords, maxKm) => {
    if (!coords) return;
    const nearby = evts
      .map((e) => ({
        ...e,
        distance: getDistanceKm(coords.latitude, coords.longitude, e.location.lat || e.location.coordinates?.lat, e.location.lng || e.location.coordinates?.lng),
      }))
      .filter((e) => e.distance <= maxKm)
      .sort((a, b) => a.distance - b.distance);
    setFiltered(nearby);
  };

  useEffect(() => {
    (async () => {
      const coords = await requestLocation();
      if (coords) await fetchEvents(coords);
    })();
  }, []);

  useEffect(() => {
    if (location && events.length > 0) {
      filterByDistance(events, location, activeDistance);
    }
  }, [activeDistance, location, events]);

  const handleRefresh = async () => {
    setRefreshing(true);
    const coords = await requestLocation();
    if (coords) await fetchEvents(coords);
  };

  const handleSearchCity = async () => {
    if (!searchQuery.trim()) return;
    setGeocoding(true);
    try {
      const geocode = await Location.geocodeAsync(searchQuery);
      if (geocode.length > 0) {
        const { latitude, longitude } = geocode[0];
        setLocation({ latitude, longitude });
        setLoading(true);
        await fetchEvents({ latitude, longitude });
      } else {
        Alert.alert('Not Found', 'Could not find that location.');
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to search location.');
    }
    setGeocoding(false);
  };

  if (locationError) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorIcon}>📍</Text>
          <Text style={styles.errorTitle}>Location Needed</Text>
          <Text style={styles.errorMsg}>{locationError}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={() => { setLocationError(null); setLoading(true); requestLocation().then(fetchEvents); }}>
            <Text style={styles.retryBtnText}>Allow Location</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Nearby Events</Text>
          {location && <Text style={styles.headerSub}>{filtered.length} events found</Text>}
        </View>
        <TouchableOpacity style={styles.viewToggle} onPress={() => setShowMap((p) => !p)}>
          <Ionicons name={showMap ? 'list-outline' : 'map-outline'} size={20} color="#97B3AE" />
          <Text style={styles.viewToggleText}>{showMap ? 'List' : 'Map'}</Text>
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#7A8C8A" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search for a city..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          onSubmitEditing={handleSearchCity}
          returnKeyType="search"
        />
        {geocoding && <ActivityIndicator size="small" color="#97B3AE" />}
      </View>

      {/* Distance filters */}
      <View style={styles.distanceFilters}>
        {DISTANCE_FILTERS.map(({ label, value }) => (
          <TouchableOpacity
            key={value}
            style={[styles.distChip, activeDistance === value && styles.distChipActive]}
            onPress={() => setActiveDistance(value)}
          >
            <Text style={[styles.distChipText, activeDistance === value && styles.distChipTextActive]}>
              {label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <View style={styles.loadingCenter}>
          <ActivityIndicator size="large" color="#97B3AE" />
          <Text style={styles.loadingText}>Finding your location... 🌍</Text>
        </View>
      ) : showMap && location ? (
        /* ── Map View ── */
        <View style={styles.mapContainer}>
          <MapView
            style={styles.map}
            provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
            region={{
              latitude: location.latitude,
              longitude: location.longitude,
              latitudeDelta: activeDistance / 55,
              longitudeDelta: activeDistance / 55,
            }}
            showsUserLocation
            showsMyLocationButton
          >
            {filtered.map((event) => (
              <Marker
                key={event._id}
                coordinate={{ latitude: event.location.lat || event.location.coordinates?.lat, longitude: event.location.lng || event.location.coordinates?.lng }}
                onPress={() => {
                  navigation.navigate('EventDetails', { eventId: event._id });
                }}
              >
                <View style={styles.customMarker}>
                  <Ionicons name="calendar" size={12} color="#fff" />
                  <Text style={styles.customMarkerText} numberOfLines={1}>{event.title}</Text>
                </View>
                <View style={styles.markerTriangle} />
              </Marker>
            ))}
          </MapView>
        </View>
      ) : (
        /* ── List View ── */
        <FlatList
          data={filtered}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => (
            <EventRow
              item={item}
              distance={item.distance}
              onPress={() => navigation.navigate('EventDetails', { eventId: item._id })}
            />
          )}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor="#97B3AE" />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>🗺️</Text>
              <Text style={styles.emptyTitle}>No events nearby</Text>
              <Text style={styles.emptySub}>Try increasing the distance filter above</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAF8' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#E8EDEC' },
  headerTitle: { fontSize: 20, fontWeight: '700', color: '#2C3333' },
  headerSub: { fontSize: 13, color: '#7A8C8A', marginTop: 2 },
  viewToggle: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#F0F8F6', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  viewToggleText: { fontSize: 13, color: '#97B3AE', fontWeight: '600' },
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F0F4F3', marginHorizontal: 16, marginTop: 10, marginBottom: 4, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8 },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, fontSize: 14, color: '#2C3333' },
  distanceFilters: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 10, gap: 8, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#E8EDEC' },
  distChip: { paddingHorizontal: 16, paddingVertical: 7, borderRadius: 20, backgroundColor: '#F0F4F3', borderWidth: 1, borderColor: '#E8EDEC' },
  distChipActive: { backgroundColor: '#97B3AE', borderColor: '#97B3AE' },
  distChipText: { fontSize: 13, color: '#7A8C8A', fontWeight: '500' },
  distChipTextActive: { color: '#FFFFFF', fontWeight: '600' },
  loadingCenter: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  loadingText: { fontSize: 14, color: '#7A8C8A' },
  mapContainer: { flex: 1 },
  map: { flex: 1 },
  customMarker: { backgroundColor: '#3b434a', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, flexDirection: 'row', alignItems: 'center', gap: 4, borderWidth: 1, borderColor: '#e86a60' },
  customMarkerText: { color: '#fff', fontSize: 11, fontWeight: 'bold', maxWidth: 80 },
  markerTriangle: { width: 0, height: 0, backgroundColor: 'transparent', borderStyle: 'solid', borderLeftWidth: 6, borderRightWidth: 6, borderBottomWidth: 8, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: '#e86a60', transform: [{ rotate: '180deg' }], alignSelf: 'center' },
  list: { padding: 16, gap: 10 },
  eventCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 14, padding: 14, elevation: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3, gap: 10 },
  catDot: { width: 10, height: 10, borderRadius: 5 },
  eventInfo: { flex: 1 },
  eventTitle: { fontSize: 14, fontWeight: '600', color: '#2C3333' },
  eventOrg: { fontSize: 12, color: '#97B3AE', marginTop: 2 },
  eventMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 5 },
  eventMetaText: { fontSize: 11, color: '#7A8C8A' },
  distanceBadge: { backgroundColor: '#F0F8F6', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  distanceText: { fontSize: 12, color: '#97B3AE', fontWeight: '600' },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40 },
  errorIcon: { fontSize: 56, marginBottom: 16 },
  errorTitle: { fontSize: 20, fontWeight: '700', color: '#2C3333', marginBottom: 8 },
  errorMsg: { fontSize: 14, color: '#7A8C8A', textAlign: 'center', lineHeight: 20, marginBottom: 24 },
  retryBtn: { backgroundColor: '#97B3AE', paddingHorizontal: 28, paddingVertical: 12, borderRadius: 24 },
  retryBtnText: { color: '#FFFFFF', fontWeight: '600', fontSize: 15 },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 60, paddingHorizontal: 40 },
  emptyIcon: { fontSize: 56, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: '#2C3333', marginBottom: 8 },
  emptySub: { fontSize: 14, color: '#7A8C8A', textAlign: 'center' },
});
