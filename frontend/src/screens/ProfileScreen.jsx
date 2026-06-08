import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, ScrollView, Image, TouchableOpacity, StyleSheet, RefreshControl,
} from 'react-native';
import { COLORS } from '../constants/colors.js';
import { useAuth } from '../context/AuthContext.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import BadgeCard from '../components/BadgeCard.jsx';
import DonationHistoryItem from '../components/DonationHistoryItem.jsx';
import { getProfile, getBadges, getAttendedEvents, getDonationHistory } from '../services/userService.js';

const ProfileScreen = ({ navigation }) => {
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState(null);
  const [badges, setBadges] = useState([]);
  const [events, setEvents] = useState([]);
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [pRes, bRes, eRes, dRes] = await Promise.allSettled([
        getProfile(), getBadges(), getAttendedEvents(), getDonationHistory(),
      ]);
      if (pRes.status === 'fulfilled') setProfile(pRes.value.data.user);
      if (bRes.status === 'fulfilled') setBadges(bRes.value.data.badges || []);
      if (eRes.status === 'fulfilled') setEvents(eRes.value.data.events || []);
      if (dRes.status === 'fulfilled') setDonations(dRes.value.data.donations || []);
    } catch (e) { console.log('Profile fetch error:', e); }
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const onRefresh = () => { setRefreshing(true); fetchData(); };
  const handleLogout = async () => { await logout(); };

  const data = profile || user;
  const joinedDate = data?.joinedAt
    ? new Date(data.joinedAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
    : '';

  if (loading) return <LoadingSpinner />;

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.SAGE} />}
    >
      {/* Header */}
      <View style={styles.headerBar}>
        <Text style={styles.pageTitle}>My Profile</Text>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>
      </View>

      {/* Avatar + Info */}
      <View style={styles.profileSection}>
        {data?.profileImage
          ? <Image source={{ uri: data.profileImage }} style={styles.avatar} />
          : <View style={styles.avatarPlaceholder}><Text style={styles.avatarText}>{data?.fullName?.[0] || '?'}</Text></View>}
        <Text style={styles.name}>{data?.fullName}</Text>
        <Text style={styles.email}>{data?.email}</Text>
        {joinedDate ? <Text style={styles.joined}>Member since {joinedDate}</Text> : null}
        {data?.bio ? <Text style={styles.bio}>{data.bio}</Text> : null}
      </View>

      {/* Stats */}
      <View style={styles.statsCard}>
        <View style={styles.stat}><Text style={styles.statNum}>{data?.totalEventsAttended || 0}</Text><Text style={styles.statLabel}>Events</Text></View>
        <View style={styles.statDivider} />
        <View style={styles.stat}><Text style={styles.statNum}>{data?.totalHoursVolunteered || 0}</Text><Text style={styles.statLabel}>Hours</Text></View>
        <View style={styles.statDivider} />
        <View style={styles.stat}><Text style={styles.statNum}>₹{data?.totalDonated || 0}</Text><Text style={styles.statLabel}>Donated</Text></View>
      </View>

      {/* Calendar Button */}
      <TouchableOpacity 
        style={styles.calendarBtn} 
        onPress={() => navigation.navigate('MyCalendar')}
        activeOpacity={0.8}
      >
        <Text style={styles.calendarBtnText}>📅 {data?.fullName?.split(' ')[0]}'s Calendar</Text>
      </TouchableOpacity>

      {/* Applications Button */}
      <TouchableOpacity 
        style={[styles.calendarBtn, { backgroundColor: '#F0F4F3', elevation: 0, shadowOpacity: 0, marginTop: 10, borderWidth: 1, borderColor: '#E8EDEC' }]} 
        onPress={() => navigation.navigate('Applications')}
        activeOpacity={0.8}
      >
        <Text style={[styles.calendarBtnText, { color: COLORS.TEXT_PRIMARY }]}>📝 My Applied Events</Text>
      </TouchableOpacity>

      {/* Badges */}
      {badges.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🏅 Badges & Achievements</Text>
          {badges.map((badge) => <BadgeCard key={badge._id} badge={badge} />)}
        </View>
      )}

      {/* Interests */}
      {data?.interests?.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>💚 My Interests</Text>
          <View style={styles.chipsRow}>
            {data.interests.map((interest) => (
              <View key={interest} style={styles.chip}>
                <Text style={styles.chipText}>{interest}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Donation History */}
      {donations.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>💝 Donation History</Text>
          {donations.map((donation) => <DonationHistoryItem key={donation._id} donation={donation} />)}
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.PRIMARY_BG },
  scroll: { paddingBottom: 40 },
  headerBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 56, paddingBottom: 16 },
  pageTitle: { fontSize: 22, fontWeight: '800', color: COLORS.TEXT_PRIMARY },
  logoutBtn: { backgroundColor: COLORS.INPUT_BG, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8 },
  logoutText: { fontSize: 13, color: COLORS.TEXT_SECONDARY, fontWeight: '600' },
  profileSection: { alignItems: 'center', paddingHorizontal: 20, paddingBottom: 20 },
  avatar: { width: 90, height: 90, borderRadius: 45, marginBottom: 12, borderWidth: 3, borderColor: COLORS.SAGE_LIGHT },
  avatarPlaceholder: { width: 90, height: 90, borderRadius: 45, backgroundColor: COLORS.MINT, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  avatarText: { fontSize: 36, fontWeight: '700', color: COLORS.SAGE_DARK },
  name: { fontSize: 22, fontWeight: '800', color: COLORS.TEXT_PRIMARY, marginBottom: 4 },
  email: { fontSize: 14, color: COLORS.TEXT_SECONDARY, marginBottom: 4 },
  joined: { fontSize: 12, color: COLORS.TEXT_LIGHT, marginBottom: 10 },
  bio: { fontSize: 14, color: COLORS.TEXT_SECONDARY, textAlign: 'center', lineHeight: 20, paddingHorizontal: 20 },
  statsCard: { flexDirection: 'row', backgroundColor: COLORS.CARD_BG, marginHorizontal: 20, borderRadius: 16, padding: 18, justifyContent: 'space-around', elevation: 1, shadowColor: COLORS.SHADOW, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 1, shadowRadius: 6, marginBottom: 8 },
  stat: { alignItems: 'center' },
  statNum: { fontSize: 20, fontWeight: '800', color: COLORS.TEXT_PRIMARY },
  statLabel: { fontSize: 11, color: COLORS.TEXT_SECONDARY, marginTop: 3 },
  statDivider: { width: 1, backgroundColor: COLORS.BORDER },
  calendarBtn: {
    backgroundColor: COLORS.SAGE,
    marginHorizontal: 20,
    marginTop: 12,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    elevation: 2,
    shadowColor: COLORS.SHADOW,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
  },
  calendarBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  section: { paddingHorizontal: 20, marginTop: 20 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: COLORS.TEXT_PRIMARY, marginBottom: 14 },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { backgroundColor: COLORS.MINT, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7 },
  chipText: { fontSize: 13, color: COLORS.SAGE_DARK, fontWeight: '600' },
  eventItem: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: COLORS.CARD_BG, borderRadius: 14, padding: 14, marginBottom: 10, elevation: 1, gap: 12 },
  eventIcon: { fontSize: 20 },
  eventInfo: { flex: 1 },
  eventTitle: { fontSize: 14, fontWeight: '700', color: COLORS.TEXT_PRIMARY, marginBottom: 4 },
  eventMeta: { fontSize: 12, color: COLORS.TEXT_SECONDARY, marginBottom: 2 },
});

export default ProfileScreen;
