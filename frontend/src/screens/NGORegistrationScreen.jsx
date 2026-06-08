import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, KeyboardAvoidingView, Platform, Alert, ActivityIndicator,
} from 'react-native';
import { COLORS } from '../constants/colors.js';
import api from '../services/api';

const NGORegistrationScreen = ({ navigation }) => {
  const [formData, setFormData] = useState({
    orgName: '',
    mission: '',
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleRegister = async () => {
    const { orgName, fullName, email, password, confirmPassword, mission } = formData;
    if (!orgName || !fullName || !email || !password || !confirmPassword) {
      return Alert.alert('Missing Fields', 'Please fill in all required fields.');
    }
    if (password !== confirmPassword) {
      return Alert.alert('Passwords Mismatch', 'Passwords do not match.');
    }

    setLoading(true);
    try {
      await api.post('/auth/register-ngo', {
        orgName,
        mission,
        fullName,
        email: email.trim().toLowerCase(),
        password,
      });
      
      Alert.alert(
        'Application Submitted! 🎉',
        'Your NGO registration has been submitted and is pending admin approval. You will be able to log in once the super admin verifies your organization.',
        [{ text: 'OK', onPress: () => navigation.navigate('Landing') }]
      );
    } catch (err) {
      const msg = err?.response?.data?.message || 'Registration failed. Please try again.';
      Alert.alert('Registration Failed', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backArrow}>← Back</Text>
        </TouchableOpacity>

        <View style={styles.header}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoEmoji}>🏢</Text>
          </View>
          <Text style={styles.heading}>Register your NGO</Text>
          <Text style={styles.subtitle}>Join NGO Connect to manage events, volunteers, and track your impact.</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.sectionTitle}>Organisation Details</Text>
          
          <View style={styles.inputWrapper}>
            <Text style={styles.label}>Organisation Name *</Text>
            <TextInput
              style={styles.input}
              value={formData.orgName}
              onChangeText={(t) => setFormData({ ...formData, orgName: t })}
              placeholder="e.g. Green Earth Initiative"
              placeholderTextColor={COLORS.TEXT_SECONDARY}
            />
          </View>

          <View style={styles.inputWrapper}>
            <Text style={styles.label}>Mission Statement</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={formData.mission}
              onChangeText={(t) => setFormData({ ...formData, mission: t })}
              placeholder="Briefly describe your NGO's mission..."
              placeholderTextColor={COLORS.TEXT_SECONDARY}
              multiline
              numberOfLines={3}
            />
          </View>

          <Text style={styles.sectionTitle}>Admin Account</Text>

          <View style={styles.inputWrapper}>
            <Text style={styles.label}>Admin Full Name *</Text>
            <TextInput
              style={styles.input}
              value={formData.fullName}
              onChangeText={(t) => setFormData({ ...formData, fullName: t })}
              placeholder="e.g. John Doe"
              placeholderTextColor={COLORS.TEXT_SECONDARY}
            />
          </View>

          <View style={styles.inputWrapper}>
            <Text style={styles.label}>Admin Email *</Text>
            <TextInput
              style={styles.input}
              value={formData.email}
              onChangeText={(t) => setFormData({ ...formData, email: t })}
              placeholder="admin@ngo.org"
              placeholderTextColor={COLORS.TEXT_SECONDARY}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputWrapper}>
            <Text style={styles.label}>Password *</Text>
            <View style={styles.passwordRow}>
              <TextInput
                style={[styles.input, { flex: 1, borderRadius: 0, backgroundColor: 'transparent' }]}
                value={formData.password}
                onChangeText={(t) => setFormData({ ...formData, password: t })}
                placeholder="Create a strong password"
                placeholderTextColor={COLORS.TEXT_SECONDARY}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeBtn}
              >
                <Text style={styles.eyeIcon}>{showPassword ? '🙈' : '👁️'}</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.inputWrapper}>
            <Text style={styles.label}>Confirm Password *</Text>
            <TextInput
              style={styles.input}
              value={formData.confirmPassword}
              onChangeText={(t) => setFormData({ ...formData, confirmPassword: t })}
              placeholder="Repeat your password"
              placeholderTextColor={COLORS.TEXT_SECONDARY}
              secureTextEntry={!showPassword}
            />
          </View>

          <TouchableOpacity
            style={[styles.btn, loading && styles.btnDisabled]}
            onPress={handleRegister}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.btnText}>Submit Application</Text>
            }
          </TouchableOpacity>
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.PRIMARY_BG },
  scroll: { flexGrow: 1, padding: 28, paddingTop: 16 },
  backBtn: { marginBottom: 16 },
  backArrow: { fontSize: 14, color: COLORS.TEXT_SECONDARY, fontWeight: '600' },
  header: { alignItems: 'flex-start', marginBottom: 24 },
  logoCircle: {
    width: 60, height: 60, borderRadius: 30, backgroundColor: '#9C6DB020',
    alignItems: 'center', justifyContent: 'center', marginBottom: 16,
  },
  logoEmoji: { fontSize: 28 },
  heading: { fontSize: 28, fontWeight: '800', color: COLORS.TEXT_PRIMARY, marginBottom: 8 },
  subtitle: { fontSize: 15, color: COLORS.TEXT_SECONDARY, lineHeight: 22 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.TEXT_PRIMARY, marginTop: 12, marginBottom: 16 },
  form: { marginTop: 8 },
  inputWrapper: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.TEXT_PRIMARY, marginBottom: 8 },
  input: {
    backgroundColor: COLORS.SURFACE,
    borderWidth: 1, borderColor: COLORS.BORDER,
    borderRadius: 14, padding: 16, fontSize: 15,
    color: COLORS.TEXT_PRIMARY,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  passwordRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.SURFACE,
    borderWidth: 1, borderColor: COLORS.BORDER,
    borderRadius: 14,
  },
  eyeBtn: { padding: 16 },
  eyeIcon: { fontSize: 16 },
  btn: {
    backgroundColor: '#9C6DB0',
    padding: 18, borderRadius: 14,
    alignItems: 'center', marginTop: 12, marginBottom: 24,
    shadowColor: '#9C6DB0', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 4,
  },
  btnDisabled: { opacity: 0.7 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});

export default NGORegistrationScreen;
