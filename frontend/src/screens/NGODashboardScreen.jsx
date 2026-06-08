import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, ActivityIndicator, RefreshControl, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function NGODashboardScreen({ navigation }) {
  const { user, logout } = useAuth();
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDashboard = async () => {
    try {
      const res = await api.get('/ngo/dashboard');
      setData(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); setRefreshing(false); }
  };

  useFocusEffect(
    useCallback(() => {
      fetchDashboard();
    }, [])
  );

  if (loading) return (
    <SafeAreaView style={styles.container}>
      <ActivityIndicator size="large" color="#97B3AE" style={{ marginTop: 40 }} />
    </SafeAreaView>
  );

  const org = data?.organization;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchDashboard(); }} tintColor="#97B3AE" />}>

        {/* Header */}
        <LinearGradient colors={['#2E4057', '#97B3AE']} style={styles.header}>
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.headerSub}>NGO Dashboard</Text>
              <Text style={styles.headerTitle}>{org?.name || 'Your Organisation'}</Text>
              {org?.isVerified && <View style={styles.verifiedBadge}><Text style={styles.verifiedText}>✅ Verified</Text></View>}
            </View>
            <TouchableOpacity onPress={() => Alert.alert('Logout', 'Sign out?', [{ text: 'Cancel', style: 'cancel' }, { text: 'Logout', style: 'destructive', onPress: logout }])}>
              <Ionicons name="log-out-outline" size={22} color="rgba(255,255,255,0.8)" />
            </TouchableOpacity>
          </View>
        </LinearGradient>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{data?.stats?.totalEvents || 0}</Text>
            <Text style={styles.statLabel}>Total Events</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{data?.stats?.totalRegistrations || 0}</Text>
            <Text style={styles.statLabel}>Registrations</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{data?.upcomingEvents?.length || 0}</Text>
            <Text style={styles.statLabel}>Upcoming</Text>
          </View>
        </View>

        {/* Quick actions */}
        <Text style={styles.sectionTitle}>Actions</Text>
        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('NGOEvents')}>
            <Ionicons name="calendar-outline" size={28} color="#90CAF9" />
            <Text style={styles.actionLabel}>My Events</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('NGOCreateEvent')}>
            <Ionicons name="add-circle-outline" size={28} color="#A5D6A7" />
            <Text style={styles.actionLabel}>New Event</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('NGOProfile')}>
            <Ionicons name="business-outline" size={28} color="#CE93D8" />
            <Text style={styles.actionLabel}>Edit Profile</Text>
          </TouchableOpacity>
        </View>

        {/* Upcoming events */}
        {data?.upcomingEvents?.length > 0 && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Upcoming Events</Text>
              <TouchableOpacity onPress={() => navigation.navigate('NGOEvents')}>
                <Text style={styles.seeAll}>See all →</Text>
              </TouchableOpacity>
            </View>
            {data.upcomingEvents.map((e) => (
              <TouchableOpacity key={e._id} style={styles.eventRow} onPress={() => navigation.navigate('NGOEventApplications', { eventId: e._id, eventTitle: e.title })}>
                <View style={styles.eventInfo}>
                  <Text style={styles.eventTitle}>{e.title}</Text>
                  <Text style={styles.eventMeta}>
                    📅 {new Date(e.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    {'  '}👥 {e.participantCount}/{e.capacity || '?'}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color="#B0BEC5" />
              </TouchableOpacity>
            ))}
          </>
        )}

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAF8' },
  header: { padding: 24 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  headerSub: { fontSize: 12, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: 1 },
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#FFFFFF', marginTop: 4, marginBottom: 6 },
  verifiedBadge: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12, alignSelf: 'flex-start' },
  verifiedText: { fontSize: 12, color: '#FFFFFF', fontWeight: '600' },
  statsRow: { flexDirection: 'row', margin: 16, gap: 10 },
  statCard: { flex: 1, backgroundColor: '#FFFFFF', borderRadius: 14, padding: 14, alignItems: 'center', elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 3 },
  statValue: { fontSize: 26, fontWeight: '800', color: '#2C3333' },
  statLabel: { fontSize: 12, color: '#7A8C8A', marginTop: 3 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#2C3333', paddingHorizontal: 20, marginTop: 8, marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingRight: 20 },
  seeAll: { fontSize: 13, color: '#97B3AE', fontWeight: '600' },
  actionsRow: { flexDirection: 'row', paddingHorizontal: 16, gap: 10, marginBottom: 8 },
  actionCard: { flex: 1, backgroundColor: '#FFFFFF', borderRadius: 14, padding: 16, alignItems: 'center', elevation: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 3 },
  actionLabel: { fontSize: 12, fontWeight: '600', color: '#2C3333', marginTop: 6, textAlign: 'center' },
  eventRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#F0F4F3' },
  eventInfo: { flex: 1 },
  eventTitle: { fontSize: 14, fontWeight: '600', color: '#2C3333' },
  eventMeta: { fontSize: 12, color: '#7A8C8A', marginTop: 2 },
});
