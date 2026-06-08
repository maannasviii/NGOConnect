import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, ActivityIndicator, RefreshControl, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const StatCard = ({ icon, label, value, color }) => (
  <View style={[styles.statCard, { borderLeftColor: color }]}>
    <Text style={styles.statIcon}>{icon}</Text>
    <Text style={styles.statValue}>{value ?? '—'}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const QuickAction = ({ icon, label, color, onPress }) => (
  <TouchableOpacity style={styles.quickAction} onPress={onPress} activeOpacity={0.8}>
    <View style={[styles.quickActionIcon, { backgroundColor: color + '20' }]}>
      <Ionicons name={icon} size={22} color={color} />
    </View>
    <Text style={styles.quickActionLabel}>{label}</Text>
  </TouchableOpacity>
);

export default function AdminDashboardScreen({ navigation }) {
  const { user, logout } = useAuth();
  const [data, setData]         = useState(null);
  const [loading, setLoading]   = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDashboard = async () => {
    try {
      const res = await api.get('/admin/dashboard');
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchDashboard(); }, []);

  const handleLogout = () => {
    Alert.alert('Logout', 'Sign out of admin panel?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: logout },
    ]);
  };

  if (loading) return (
    <SafeAreaView style={styles.container}>
      <ActivityIndicator size="large" color="#97B3AE" style={{ marginTop: 40 }} />
    </SafeAreaView>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchDashboard(); }} tintColor="#97B3AE" />}
      >
        {/* Header */}
        <LinearGradient colors={['#2C3333', '#2E4057']} style={styles.header}>
          <View>
            <Text style={styles.headerSub}>Super Admin Panel</Text>
            <Text style={styles.headerTitle}>Welcome, {user?.fullName?.split(' ')[0]} 👑</Text>
          </View>
          <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
            <Ionicons name="log-out-outline" size={22} color="rgba(255,255,255,0.8)" />
          </TouchableOpacity>
        </LinearGradient>

        {/* Stats */}
        <Text style={styles.sectionTitle}>Platform Overview</Text>
        <View style={styles.statsGrid}>
          <StatCard icon="👥" label="Volunteers"  value={data?.stats?.totalUsers}         color="#97B3AE" />
          <StatCard icon="🏢" label="NGOs"        value={data?.stats?.totalNGOs}          color="#CE93D8" />
          <StatCard icon="🎪" label="Events"      value={data?.stats?.totalEvents}        color="#90CAF9" />
          <StatCard icon="📋" label="Registrations" value={data?.stats?.totalRegistrations} color="#F48FB1" />
        </View>
        <View style={styles.donationBanner}>
          <Text style={styles.donationLabel}>💝 Total Donations Raised</Text>
          <Text style={styles.donationValue}>₹{(data?.stats?.totalDonated || 0).toLocaleString('en-IN')}</Text>
        </View>

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickActionsGrid}>
          <QuickAction icon="people-outline"    label="Manage Users"   color="#97B3AE"  onPress={() => navigation.navigate('AdminUsers')} />
          <QuickAction icon="calendar-outline"  label="All Events"     color="#90CAF9"  onPress={() => navigation.navigate('AdminEvents')} />
          <QuickAction icon="business-outline"  label="NGOs"           color="#CE93D8"  onPress={() => navigation.navigate('AdminOrgs')} />
          <QuickAction icon="shield-checkmark-outline" label="Verify NGOs" color="#A5D6A7" onPress={() => navigation.navigate('AdminOrgs', { filter: 'unverified' })} />
        </View>

        {/* Recent Users */}
        {data?.recentUsers?.length > 0 && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent Signups</Text>
              <TouchableOpacity onPress={() => navigation.navigate('AdminUsers')}>
                <Text style={styles.seeAll}>See all →</Text>
              </TouchableOpacity>
            </View>
            {data.recentUsers.map((u) => (
              <View key={u._id} style={styles.listRow}>
                <View style={styles.listAvatar}><Text style={styles.listAvatarText}>{u.fullName[0]}</Text></View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.listName}>{u.fullName}</Text>
                  <Text style={styles.listSub}>{u.email}</Text>
                </View>
                <Text style={styles.listDate}>{new Date(u.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</Text>
              </View>
            ))}
          </>
        )}

        {/* Recent Events */}
        {data?.recentEvents?.length > 0 && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent Events</Text>
              <TouchableOpacity onPress={() => navigation.navigate('AdminEvents')}>
                <Text style={styles.seeAll}>See all →</Text>
              </TouchableOpacity>
            </View>
            {data.recentEvents.map((e) => (
              <View key={e._id} style={styles.listRow}>
                <View style={[styles.listAvatar, { backgroundColor: '#E3F2FD' }]}><Text style={styles.listAvatarText}>🎪</Text></View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.listName}>{e.title}</Text>
                  <Text style={styles.listSub}>{e.organizer?.name} · {e.category}</Text>
                </View>
                <Text style={styles.listDate}>{new Date(e.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</Text>
              </View>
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
  header: { padding: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerSub: { fontSize: 12, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: 1 },
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#FFFFFF', marginTop: 4 },
  logoutBtn: { padding: 8 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#2C3333', paddingHorizontal: 20, marginTop: 20, marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingRight: 20 },
  seeAll: { fontSize: 13, color: '#97B3AE', fontWeight: '600' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, gap: 10 },
  statCard: { width: '47%', backgroundColor: '#FFFFFF', borderRadius: 14, padding: 16, borderLeftWidth: 4, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4 },
  statIcon: { fontSize: 24, marginBottom: 6 },
  statValue: { fontSize: 26, fontWeight: '800', color: '#2C3333' },
  statLabel: { fontSize: 12, color: '#7A8C8A', marginTop: 2 },
  donationBanner: { marginHorizontal: 16, marginTop: 10, backgroundColor: '#FFF0F3', borderRadius: 14, padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  donationLabel: { fontSize: 14, color: '#7A8C8A', fontWeight: '600' },
  donationValue: { fontSize: 22, fontWeight: '800', color: '#F48FB1' },
  quickActionsGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, gap: 10, marginBottom: 4 },
  quickAction: { width: '47%', backgroundColor: '#FFFFFF', borderRadius: 14, padding: 16, alignItems: 'center', elevation: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 3 },
  quickActionIcon: { width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  quickActionLabel: { fontSize: 13, fontWeight: '600', color: '#2C3333', textAlign: 'center' },
  listRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 10, gap: 12 },
  listAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#D2E0D3', justifyContent: 'center', alignItems: 'center' },
  listAvatarText: { fontSize: 16, fontWeight: '700', color: '#97B3AE' },
  listName: { fontSize: 14, fontWeight: '600', color: '#2C3333' },
  listSub: { fontSize: 12, color: '#7A8C8A', marginTop: 1 },
  listDate: { fontSize: 12, color: '#B0BEC5' },
});
