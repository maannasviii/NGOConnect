import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  ActivityIndicator, Alert, RefreshControl, TextInput, Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import api from '../services/api';

const ROLE_META = {
  user:  { label: 'Volunteer', color: '#97B3AE', bg: '#F0F8F6' },
  ngo:   { label: 'NGO',       color: '#CE93D8', bg: '#F3E5F5' },
  admin: { label: 'Admin',     color: '#F48FB1', bg: '#FFEBEE' },
};

export default function AdminUsersScreen({ navigation }) {
  const [users, setUsers]             = useState([]);
  const [loading, setLoading]         = useState(true);
  const [refreshing, setRefreshing]   = useState(false);
  const [search, setSearch]           = useState('');
  const [roleFilter, setRoleFilter]   = useState('');
  const [showCreateNGO, setShowCreateNGO] = useState(false);

  // Create NGO form state
  const [ngoForm, setNgoForm] = useState({ fullName: '', email: '', password: '', organizationId: '' });
  const [orgs, setOrgs]       = useState([]);
  const [creating, setCreating] = useState(false);

  const fetchUsers = useCallback(async () => {
    try {
      const params = new URLSearchParams({ search, ...(roleFilter && { role: roleFilter }) });
      const res = await api.get(`/admin/users?${params}`);
      setUsers(res.data.users);
    } catch (err) { console.error(err); }
    finally { setLoading(false); setRefreshing(false); }
  }, [search, roleFilter]);

  const fetchOrgs = async () => {
    const res = await api.get('/admin/organizations');
    setOrgs(res.data.organizations);
  };

  useEffect(() => { setLoading(true); fetchUsers(); }, [search, roleFilter]);

  const handleDelete = (u) => {
    Alert.alert('Delete User', `Delete ${u.fullName}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        await api.delete(`/admin/users/${u._id}`);
        setUsers((prev) => prev.filter((x) => x._id !== u._id));
      }},
    ]);
  };

  const handleCreateNGO = async () => {
    if (!ngoForm.fullName || !ngoForm.email || !ngoForm.password || !ngoForm.organizationId) {
      Alert.alert('Error', 'All fields are required'); return;
    }
    setCreating(true);
    try {
      await api.post('/admin/users/ngo', ngoForm);
      Alert.alert('Success', 'NGO account created!');
      setShowCreateNGO(false);
      setNgoForm({ fullName: '', email: '', password: '', organizationId: '' });
      fetchUsers();
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to create NGO account');
    } finally { setCreating(false); }
  };

  const renderUser = ({ item }) => {
    const role = ROLE_META[item.role] || ROLE_META.user;
    return (
      <View style={styles.row}>
        <View style={styles.avatar}><Text style={styles.avatarText}>{item.fullName[0]}</Text></View>
        <View style={{ flex: 1 }}>
          <View style={styles.rowTop}>
            <Text style={styles.name}>{item.fullName}</Text>
            <View style={[styles.roleBadge, { backgroundColor: role.bg }]}>
              <Text style={[styles.roleText, { color: role.color }]}>{role.label}</Text>
            </View>
          </View>
          <Text style={styles.email}>{item.email}</Text>
          {item.linkedOrganization && <Text style={styles.orgName}>🏢 {item.linkedOrganization.name}</Text>}
        </View>
        <TouchableOpacity onPress={() => handleDelete(item)} style={styles.deleteBtn}>
          <Ionicons name="trash-outline" size={18} color="#F48FB1" />
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#2C3333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Users</Text>
        <TouchableOpacity
          onPress={() => { fetchOrgs(); setShowCreateNGO(true); }}
          style={styles.addBtn}
        >
          <Ionicons name="person-add-outline" size={20} color="#97B3AE" />
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchBar}>
        <Ionicons name="search-outline" size={18} color="#7A8C8A" />
        <TextInput style={styles.searchInput} placeholder="Search by name or email..." placeholderTextColor="#B0BEC5" value={search} onChangeText={setSearch} />
      </View>

      {/* Role filter */}
      <View style={styles.filterRow}>
        {['', 'user', 'ngo', 'admin'].map((r) => (
          <TouchableOpacity key={r} style={[styles.filterChip, roleFilter === r && styles.filterChipActive]} onPress={() => setRoleFilter(r)}>
            <Text style={[styles.filterText, roleFilter === r && styles.filterTextActive]}>{r === '' ? 'All' : ROLE_META[r]?.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? <ActivityIndicator size="large" color="#97B3AE" style={{ marginTop: 40 }} /> : (
        <FlatList
          data={users}
          keyExtractor={(item) => item._id}
          renderItem={renderUser}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchUsers(); }} tintColor="#97B3AE" />}
          ItemSeparatorComponent={() => <View style={styles.sep} />}
          ListEmptyComponent={<View style={styles.empty}><Text style={styles.emptyText}>No users found</Text></View>}
        />
      )}

      {/* Create NGO Modal */}
      <Modal visible={showCreateNGO} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={styles.modal}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Create NGO Account</Text>
            <TouchableOpacity onPress={() => setShowCreateNGO(false)}>
              <Ionicons name="close" size={24} color="#2C3333" />
            </TouchableOpacity>
          </View>
          <View style={styles.modalBody}>
            {[
              { key: 'fullName', placeholder: 'Full Name', icon: 'person-outline' },
              { key: 'email',    placeholder: 'Email',     icon: 'mail-outline', keyboard: 'email-address' },
              { key: 'password', placeholder: 'Password',  icon: 'lock-closed-outline', secure: true },
            ].map(({ key, placeholder, icon, keyboard, secure }) => (
              <View key={key} style={styles.inputRow}>
                <Ionicons name={icon} size={18} color="#7A8C8A" />
                <TextInput
                  style={styles.input}
                  placeholder={placeholder}
                  placeholderTextColor="#B0BEC5"
                  value={ngoForm[key]}
                  onChangeText={(v) => setNgoForm((p) => ({ ...p, [key]: v }))}
                  keyboardType={keyboard}
                  secureTextEntry={secure}
                  autoCapitalize="none"
                />
              </View>
            ))}

            {/* Org picker */}
            <Text style={styles.inputLabel}>Link to Organisation</Text>
            <View style={styles.orgPicker}>
              {orgs.map((org) => (
                <TouchableOpacity
                  key={org._id}
                  style={[styles.orgOption, ngoForm.organizationId === org._id && styles.orgOptionActive]}
                  onPress={() => setNgoForm((p) => ({ ...p, organizationId: org._id }))}
                >
                  <Text style={[styles.orgOptionText, ngoForm.organizationId === org._id && styles.orgOptionTextActive]} numberOfLines={1}>
                    {org.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity style={styles.createBtn} onPress={handleCreateNGO} disabled={creating}>
              {creating ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.createBtnText}>Create NGO Account</Text>}
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAF8' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#E8EDEC' },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#2C3333' },
  addBtn: { padding: 4 },
  searchBar: { flexDirection: 'row', alignItems: 'center', margin: 16, backgroundColor: '#FFFFFF', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, gap: 8, elevation: 1 },
  searchInput: { flex: 1, fontSize: 15, color: '#2C3333' },
  filterRow: { flexDirection: 'row', paddingHorizontal: 16, paddingBottom: 10, gap: 8 },
  filterChip: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, backgroundColor: '#F0F4F3', borderWidth: 1, borderColor: '#E8EDEC' },
  filterChipActive: { backgroundColor: '#97B3AE', borderColor: '#97B3AE' },
  filterText: { fontSize: 13, color: '#7A8C8A', fontWeight: '500' },
  filterTextActive: { color: '#FFFFFF', fontWeight: '600' },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12, backgroundColor: '#FFFFFF', gap: 12 },
  avatar: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#D2E0D3', justifyContent: 'center', alignItems: 'center' },
  avatarText: { fontSize: 16, fontWeight: '700', color: '#97B3AE' },
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 2 },
  name: { fontSize: 15, fontWeight: '600', color: '#2C3333' },
  roleBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  roleText: { fontSize: 11, fontWeight: '700' },
  email: { fontSize: 12, color: '#7A8C8A' },
  orgName: { fontSize: 12, color: '#97B3AE', marginTop: 2 },
  deleteBtn: { padding: 6 },
  sep: { height: 1, backgroundColor: '#F0F4F3', marginLeft: 74 },
  empty: { paddingTop: 60, alignItems: 'center' },
  emptyText: { fontSize: 15, color: '#7A8C8A' },
  // Modal
  modal: { flex: 1, backgroundColor: '#FAFAF8' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: '#E8EDEC', backgroundColor: '#FFFFFF' },
  modalTitle: { fontSize: 18, fontWeight: '700', color: '#2C3333' },
  modalBody: { padding: 20, gap: 12 },
  inputRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, gap: 10, borderWidth: 1, borderColor: '#E8EDEC' },
  input: { flex: 1, fontSize: 15, color: '#2C3333' },
  inputLabel: { fontSize: 13, fontWeight: '600', color: '#2C3333', marginTop: 4 },
  orgPicker: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  orgOption: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, backgroundColor: '#F0F4F3', borderWidth: 1, borderColor: '#E8EDEC', maxWidth: '48%' },
  orgOptionActive: { backgroundColor: '#97B3AE', borderColor: '#97B3AE' },
  orgOptionText: { fontSize: 12, color: '#7A8C8A', fontWeight: '500' },
  orgOptionTextActive: { color: '#FFFFFF', fontWeight: '600' },
  createBtn: { marginTop: 8, backgroundColor: '#97B3AE', borderRadius: 24, paddingVertical: 14, alignItems: 'center' },
  createBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});
