import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, KeyboardAvoidingView, Platform, Alert, ActivityIndicator,
} from 'react-native';
import { COLORS } from '../constants/colors.js';
import { useAuth } from '../context/AuthContext.jsx';

const SignupScreen = ({ navigation }) => {
  const { signup } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    if (!fullName.trim() || !email.trim() || !password.trim()) {
      return Alert.alert('Missing Fields', 'Please fill in all fields.');
    }
    if (password.length < 6) {
      return Alert.alert('Weak Password', 'Password must be at least 6 characters.');
    }
    if (!agreed) {
      return Alert.alert('Terms Required', 'Please agree to the terms of service.');
    }
    setLoading(true);
    try {
      await signup(fullName.trim(), email.trim(), password);
    } catch (err) {
      const msg = err.response?.data?.message || 'Signup failed. Please try again.';
      Alert.alert('Signup Failed', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.logoContainer}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoEmoji}>🌿</Text>
          </View>
        </View>

        <Text style={styles.heading}>Join NGO Connect</Text>
        <Text style={styles.subtitle}>Be part of something meaningful. Every action counts 💝</Text>

        <View style={styles.form}>
          <View>
            <Text style={styles.label}>Full Name</Text>
            <TextInput style={styles.input} value={fullName} onChangeText={setFullName}
              placeholder="Alex Rivera" placeholderTextColor={COLORS.TEXT_LIGHT} />
          </View>
          <View>
            <Text style={styles.label}>Email</Text>
            <TextInput style={styles.input} value={email} onChangeText={setEmail}
              placeholder="you@example.com" placeholderTextColor={COLORS.TEXT_LIGHT}
              keyboardType="email-address" autoCapitalize="none" />
          </View>
          <View>
            <Text style={styles.label}>Password</Text>
            <TextInput style={styles.input} value={password} onChangeText={setPassword}
              placeholder="Min. 6 characters" placeholderTextColor={COLORS.TEXT_LIGHT}
              secureTextEntry />
          </View>

          <TouchableOpacity style={styles.checkboxRow} onPress={() => setAgreed(!agreed)} activeOpacity={0.7}>
            <View style={[styles.checkbox, agreed && styles.checkboxChecked]}>
              {agreed && <Text style={styles.checkmark}>✓</Text>}
            </View>
            <Text style={styles.termsText}>I agree to the terms of service and privacy policy</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.btn, loading && styles.btnDisabled]}
            onPress={handleSignup} disabled={loading} activeOpacity={0.85}
          >
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Create Account</Text>}
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={() => navigation.navigate('Login')} style={styles.switchLink}>
          <Text style={styles.switchText}>
            Already have an account? <Text style={styles.switchHighlight}>Sign in</Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.PRIMARY_BG },
  scroll: { flexGrow: 1, padding: 28, justifyContent: 'center' },
  logoContainer: { alignItems: 'center', marginBottom: 24 },
  logoCircle: {
    width: 72, height: 72, borderRadius: 36, backgroundColor: COLORS.MINT,
    alignItems: 'center', justifyContent: 'center',
  },
  logoEmoji: { fontSize: 32 },
  heading: { fontSize: 26, fontWeight: '800', color: COLORS.TEXT_PRIMARY, textAlign: 'center' },
  subtitle: { fontSize: 14, color: COLORS.TEXT_SECONDARY, textAlign: 'center', marginTop: 8, marginBottom: 28 },
  form: { gap: 16 },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.TEXT_PRIMARY, marginBottom: 6 },
  input: {
    backgroundColor: COLORS.INPUT_BG, borderRadius: 12, padding: 14,
    fontSize: 14, color: COLORS.TEXT_PRIMARY,
  },
  checkboxRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  checkbox: {
    width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: COLORS.BORDER,
    alignItems: 'center', justifyContent: 'center', marginTop: 1,
  },
  checkboxChecked: { backgroundColor: COLORS.CORAL, borderColor: COLORS.CORAL },
  checkmark: { color: '#fff', fontSize: 13, fontWeight: '700' },
  termsText: { fontSize: 13, color: COLORS.TEXT_SECONDARY, flex: 1, lineHeight: 19 },
  btn: {
    backgroundColor: COLORS.CORAL, borderRadius: 24, paddingVertical: 16,
    alignItems: 'center', marginTop: 4,
    elevation: 3, shadowColor: COLORS.CORAL, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8,
  },
  btnDisabled: { opacity: 0.7 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  switchLink: { marginTop: 24, alignItems: 'center' },
  switchText: { fontSize: 14, color: COLORS.TEXT_SECONDARY },
  switchHighlight: { color: COLORS.CORAL_DARK, fontWeight: '700' },
});

export default SignupScreen;
