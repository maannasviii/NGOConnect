import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import api from '../services/api';

export default function NGOProfileScreen({ navigation }) {
  const [formData, setFormData] = useState({
    description: '',
    mission: '',
    contactEmail: '',
    contactPhone: '',
    website: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/ngo/dashboard');
        const org = res.data.organization;
        if (org) {
          setFormData({
            description: org.description || '',
            mission: org.mission || '',
            contactEmail: org.contactEmail || '',
            contactPhone: org.contactPhone || '',
            website: org.website || '',
          });
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = { ...formData };

      await api.put('/ngo/profile', payload);
      Alert.alert('Success', 'Profile updated successfully!', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color="#97B3AE" style={{ marginTop: 40 }} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.headerTitle}>Edit Profile</Text>
        <Text style={styles.headerSub}>Update your organisation's public information.</Text>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Description</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="What does your NGO do?"
            value={formData.description}
            onChangeText={(t) => setFormData({ ...formData, description: t })}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Mission Statement</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Your mission..."
            value={formData.mission}
            onChangeText={(t) => setFormData({ ...formData, mission: t })}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Contact Email</Text>
          <TextInput
            style={styles.input}
            placeholder="hello@ngo.com"
            value={formData.contactEmail}
            onChangeText={(t) => setFormData({ ...formData, contactEmail: t })}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Contact Phone</Text>
          <TextInput
            style={styles.input}
            placeholder="+91 9876543210"
            value={formData.contactPhone}
            onChangeText={(t) => setFormData({ ...formData, contactPhone: t })}
            keyboardType="phone-pad"
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Website</Text>
          <TextInput
            style={styles.input}
            placeholder="https://www.yourngo.org"
            value={formData.website}
            onChangeText={(t) => setFormData({ ...formData, website: t })}
            keyboardType="url"
            autoCapitalize="none"
          />
        </View>

        <TouchableOpacity
          style={[styles.submitBtn, saving && styles.submitBtnDisabled]}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitBtnText}>Save Profile</Text>
          )}
        </TouchableOpacity>
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAF8' },
  scroll: { padding: 24 },
  headerTitle: { fontSize: 24, fontWeight: '800', color: '#2C3333', marginBottom: 4 },
  headerSub: { fontSize: 14, color: '#7A8C8A', marginBottom: 24 },
  formGroup: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '600', color: '#2C3333', marginBottom: 8 },
  input: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E8EDEC', borderRadius: 12, padding: 14, fontSize: 14, color: '#2C3333' },
  textArea: { minHeight: 100 },
  submitBtn: { backgroundColor: '#97B3AE', borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 16 },
  submitBtnDisabled: { opacity: 0.7 },
  submitBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});
