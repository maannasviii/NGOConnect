import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, ActivityIndicator, Alert, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import api from '../services/api';

const FILTERS = ['all', 'verified', 'unverified'];

export default function AdminOrgsScreen({ navigation, route }) {
  const initialFilter = route.params?.filter || 'all';
  const [orgs, setOrgs]           = useState([]);
  const [loading, setLoading]     = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState(initialFilter);

  const fetchOrgs = useCallback(async () => {
    try {
      const verified = activeFilter === 'all' ? '' : `?verified=${activeFilter === 'verified'}`;
      const res = await api.get(`/admin/organizations${verified}`);
      setOrgs(res.data.organizations);
    } catch (err) { console.error(err); }
    finally { setLoading(false); setRefreshing(false); }
  }, [activeFilter]);

  useEffect(() => { setLoading(true); fetchOrgs(); }, [activeFilter]);

  const handleVerify = async (org) => {
    const newState = !org.isVerified;
    Alert.alert(
      newState ? 'Verify NGO' : 'Revoke Verification',
      `${newState ? 'Verify' : 'Revoke verification for'} "${org.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Confirm', onPress: async () => {
          await api.put(`/admin/organizations/${org._id}/verify`, { isVerified: newState });
          setOrgs((prev) => prev.map((o) => o._id === org._id ? { ...o, isVerified: newState } : o));
        }},
      ]
    );
  };

  const handleDelete = (org) => {
    Alert.alert('Delete NGO', `Delete "${org.name}" and all its linked accounts?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        await api.delete(`/admin/organizations/${org._id}`);
        setOrgs((prev) => prev.filter((o) => o._id !== org._id));
      }},
    ]);
  };

  const renderOrg = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <View style={styles.orgInfo}>
          <Text style={styles.orgName}>{item.name}</Text>
          <Text style={styles.orgCategory}>{item.category?.join(', ')}</Text>
        </View>
        <View style={[styles.verifiedBadge, { backgroundColor: item.isVerified ? '#E8F5E9' : '#FFF3E0' }]}>
          <Text style={[styles.verifiedText, { color: item.isVerified ? '#66BB6A' : '#FFA726' }]}>
            {item.isVerified ? '✅ Verified' : '⏳ Pending'}
          </Text>
        </View>
      </View>
      <Text style={styles.orgDesc} numberOfLines={2}>{item.description || 'No description'}</Text>
      <View style={styles.cardMeta}>
        <Text style={styles.cardMetaText}>📍 {item.location || 'Unknown'}</Text>
        <Text style={styles.cardMetaText}>👤 {item.founderName || '—'}</Text>
      </View>
      <View style={styles.cardActions}>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: item.isVerified ? '#FFF3E0' : '#E8F5E9' }]}
          onPress={() => handleVerify(item)}
        >
          <Ionicons name={item.isVerified ? 'close-circle-outline' : 'checkmark-circle-outline'} size={16} color={item.isVerified ? '#FFA726' : '#66BB6A'} />
          <Text style={[styles.actionBtnText, { color: item.isVerified ? '#FFA726' : '#66BB6A' }]}>
            {item.isVerified ? 'Revoke' : 'Verify'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: '#FFEBEE' }]}
          onPress={() => handleDelete(item)}
        >
          <Ionicons name="trash-outline" size={16} color="#F48FB1" />
          <Text style={[styles.actionBtnText, { color: '#F48FB1' }]}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#2C3333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Organisations</Text>
        <View style={{ width: 32 }} />
      </View>

      {/* Filters */}
      <View style={styles.filterRow}>
        {FILTERS.map((f) => (
          <TouchableOpacity key={f} style={[styles.filterChip, activeFilter === f && styles.filterChipActive]} onPress={() => setActiveFilter(f)}>
            <Text style={[styles.filterText, activeFilter === f && styles.filterTextActive]}>{f.charAt(0).toUpperCase() + f.slice(1)}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? <ActivityIndicator size="large" color="#97B3AE" style={{ marginTop: 40 }} /> : (
        <FlatList
          data={orgs}
          keyExtractor={(item) => item._id}
          renderItem={renderOrg}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchOrgs(); }} tintColor="#97B3AE" />}
          ListEmptyComponent={<View style={styles.empty}><Text style={styles.emptyText}>No organisations found</Text></View>}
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
  filterRow: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 10, gap: 8 },
  filterChip: { paddingHorizontal: 16, paddingVertical: 7, borderRadius: 20, backgroundColor: '#F0F4F3', borderWidth: 1, borderColor: '#E8EDEC' },
  filterChipActive: { backgroundColor: '#97B3AE', borderColor: '#97B3AE' },
  filterText: { fontSize: 13, color: '#7A8C8A', fontWeight: '500' },
  filterTextActive: { color: '#FFFFFF', fontWeight: '600' },
  list: { paddingHorizontal: 16, gap: 12, paddingBottom: 20 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  orgInfo: { flex: 1, marginRight: 10 },
  orgName: { fontSize: 16, fontWeight: '700', color: '#2C3333' },
  orgCategory: { fontSize: 12, color: '#97B3AE', marginTop: 2 },
  verifiedBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  verifiedText: { fontSize: 12, fontWeight: '600' },
  orgDesc: { fontSize: 13, color: '#7A8C8A', lineHeight: 18, marginBottom: 10 },
  cardMeta: { flexDirection: 'row', gap: 16, marginBottom: 12 },
  cardMetaText: { fontSize: 12, color: '#7A8C8A' },
  cardActions: { flexDirection: 'row', gap: 10 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
  actionBtnText: { fontSize: 13, fontWeight: '600' },
  empty: { paddingTop: 60, alignItems: 'center' },
  emptyText: { fontSize: 15, color: '#7A8C8A' },
});
