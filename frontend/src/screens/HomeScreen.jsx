import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, ScrollView, FlatList, Image, TouchableOpacity,
  StyleSheet, RefreshControl, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext.jsx';
import { COLORS } from '../constants/colors.js';
import { CATEGORIES } from '../constants/categories.js';
import { getLocationImage } from '../constants/locationImages.js';
import EventCard from '../components/EventCard.jsx';
import OrgCard from '../components/OrgCard.jsx';
import CategoryCard from '../components/CategoryCard.jsx';
import SearchBar from '../components/SearchBar.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { getHighlightedEvents, getUpcomingEvents } from '../services/eventService.js';
import { getFeaturedOrganizations } from '../services/orgService.js';
import { getCategories } from '../services/userService.js';

const { width } = Dimensions.get('window');

const HomeScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [highlighted, setHighlighted] = useState([]);
  const [upcoming, setUpcoming] = useState([]);
  const [orgs, setOrgs] = useState([]);
  const [categories, setCategories] = useState(CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [bannerIndex, setBannerIndex] = useState(0);

  const fetchData = useCallback(async () => {
    try {
      const [hlRes, upRes, orgRes, catRes] = await Promise.allSettled([
        getHighlightedEvents(),
        getUpcomingEvents(6),
        getFeaturedOrganizations(),
        getCategories(),
      ]);
      if (hlRes.status === 'fulfilled') setHighlighted(hlRes.value.data.events || []);
      if (upRes.status === 'fulfilled') setUpcoming(upRes.value.data.events || []);
      if (orgRes.status === 'fulfilled') setOrgs(orgRes.value.data.organizations || []);
      if (catRes.status === 'fulfilled') {
        const apiCats = catRes.value.data.categories || [];
        setCategories(
          CATEGORIES.map((c) => {
            const found = apiCats.find((a) => a.name === c.name);
            return found ? { ...c, eventCount: found.eventCount } : c;
          })
        );
      }
    } catch (e) {
      console.log('HomeScreen fetch error:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const onRefresh = () => { setRefreshing(true); fetchData(); };

  const handleSearch = () => {
    if (search.trim()) {
      navigation.navigate('CategoryEvents', { search: search.trim() });
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.SAGE} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Good day, {user?.fullName?.split(' ')[0] || 'Friend'}</Text>
          <Text style={styles.tagline}>NGO Connect</Text>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('ProfileTab')} style={styles.avatarBtn}>
          {user?.profileImage ? (
            <Image source={{ uri: user.profileImage }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarText}>{user?.fullName?.[0] || '?'}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Search */}
      <SearchBar value={search} onChangeText={setSearch} onSubmit={handleSearch} style={styles.search} />

      {/* Highlighted Banner */}
      {highlighted.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>This Month's Highlights</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.carousel}>
            {highlighted.map((event) => (
              <TouchableOpacity
                key={event._id}
                onPress={() => navigation.navigate('EventDetails', { eventId: event._id })}
                activeOpacity={0.9}
                style={styles.bannerCard}
              >
                <Image source={getLocationImage(event.location?.name)} style={styles.bannerImage} />
                <LinearGradient
                  colors={['transparent', 'rgba(44,51,51,0.85)']}
                  style={styles.bannerGradient}
                >
                  <View style={styles.bannerBadge}>
                    <Text style={styles.bannerBadgeText}>{event.category}</Text>
                  </View>
                  <Text style={styles.bannerTitle} numberOfLines={2}>{event.title}</Text>
                  <Text style={styles.bannerDate}>
                    {new Date(event.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    {event.organizer?.name ? ` · ${event.organizer.name}` : ''}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Explore by Cause */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Explore by Cause</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryScroll}
        >
          {categories.map((cat, i) => (
            <CategoryCard
              key={cat.name}
              category={cat}
              eventCount={cat.eventCount}
              onPress={() => navigation.navigate('CategoryEvents', { category: cat.name })}
              style={styles.categoryScrollItem}
            />
          ))}
        </ScrollView>
      </View>

      {/* Upcoming Events */}
      {upcoming.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Upcoming Events</Text>
          {upcoming.map((event) => (
            <EventCard
              key={event._id}
              event={event}
              onPress={() => navigation.navigate('EventDetails', { eventId: event._id })}
            />
          ))}
        </View>
      )}

      {/* Featured Orgs */}
      {orgs.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Featured Organizations</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {orgs.map((org) => (
              <OrgCard
                key={org._id}
                org={org}
                onPress={() => navigation.navigate('OrgDetails', { orgId: org._id })}
              />
            ))}
          </ScrollView>
        </View>
      )}

      {/* Donation CTA */}
      <TouchableOpacity
        onPress={() => navigation.navigate('Donate')}
        activeOpacity={0.9}
        style={styles.section}
      >
        <LinearGradient colors={[COLORS.DARK, COLORS.DARK_BLUE]} style={styles.donationBanner}>
          <Ionicons name="heart" size={36} color="#fff" style={{ marginBottom: 10 }} />
          <Text style={styles.donationTitle}>Make a Difference Today</Text>
          <Text style={styles.donationSub}>Every rupee plants a seed of change</Text>
          <View style={styles.donationBtn}>
            <Text style={styles.donationBtnText}>Donate Now →</Text>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.PRIMARY_BG },
  content: { paddingBottom: 32 },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 56, paddingBottom: 16,
  },
  greeting: { fontSize: 13, color: COLORS.TEXT_SECONDARY, marginBottom: 2 },
  tagline: { fontSize: 20, fontWeight: '800', color: COLORS.TEXT_PRIMARY },
  avatarBtn: {},
  avatar: { width: 40, height: 40, borderRadius: 20 },
  avatarPlaceholder: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.MINT,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontSize: 16, fontWeight: '700', color: COLORS.SAGE_DARK },
  search: { marginHorizontal: 20, marginBottom: 8 },
  section: { paddingHorizontal: 20, marginTop: 24 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: COLORS.TEXT_PRIMARY, marginBottom: 14 },
  carousel: { marginLeft: -4 },
  bannerCard: {
    width: width - 56, height: 200, borderRadius: 20, overflow: 'hidden',
    marginRight: 14, elevation: 3,
    shadowColor: 'rgba(0,0,0,0.15)', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 1, shadowRadius: 8,
  },
  bannerImage: { width: '100%', height: '100%' },
  bannerGradient: {
    position: 'absolute', bottom: 0, left: 0, right: 0, padding: 16, paddingTop: 40,
  },
  bannerBadge: {
    alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20, marginBottom: 6,
  },
  bannerBadgeText: { color: '#fff', fontSize: 11, fontWeight: '600' },
  bannerTitle: { color: '#fff', fontSize: 16, fontWeight: '700', lineHeight: 22, marginBottom: 4 },
  bannerDate: { color: 'rgba(255,255,255,0.75)', fontSize: 12 },
  categoryScroll: { paddingVertical: 8, paddingHorizontal: 4, paddingRight: 20 },
  categoryScrollItem: { width: 110, flex: 0, margin: 0, marginRight: 12 },
  donationBanner: {
    borderRadius: 20, padding: 24, alignItems: 'center',
    elevation: 3, shadowColor: COLORS.DARK, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 10,
  },
  donationEmoji: { fontSize: 36, marginBottom: 10 },
  donationTitle: { fontSize: 20, fontWeight: '800', color: '#fff', textAlign: 'center' },
  donationSub: { fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 6, textAlign: 'center' },
  donationBtn: {
    marginTop: 18, backgroundColor: COLORS.CORAL, borderRadius: 24,
    paddingHorizontal: 28, paddingVertical: 12,
  },
  donationBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});

export default HomeScreen;
