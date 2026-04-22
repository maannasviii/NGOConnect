import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, KeyboardAvoidingView, Platform, Alert, ActivityIndicator,
} from 'react-native';
import { COLORS } from '../constants/colors.js';
import { useAuth } from '../context/AuthContext.jsx';

const LoginScreen = ({ navigation }) => {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      return Alert.alert('Missing Fields', 'Please enter your email and password.');
    }
    setLoading(true);
    try {
      await login(email.trim(), password);
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Please try again.';
      Alert.alert('Login Failed', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {/* Logo */}
        <View style={styles.logoContainer}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoEmoji}>❤️</Text>
          </View>
          <Text style={styles.appName}>NGO Connect</Text>
        </View>

        <Text style={styles.heading}>Welcome Back</Text>
        <Text style={styles.subtitle}>Sign in to continue making a difference 🌿</Text>

        {/* Fields */}
        <View style={styles.form}>
          <View style={styles.inputWrapper}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              placeholderTextColor={COLORS.TEXT_LIGHT}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputWrapper}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>Password</Text>
              <TouchableOpacity>
                <Text style={styles.forgot}>Forgot?</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.passwordRow}>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                placeholderTextColor={COLORS.TEXT_LIGHT}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
                <Text style={styles.eyeIcon}>{showPassword ? '🙈' : '👁️'}</Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.btn, loading && styles.btnDisabled]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.btnText}>Sign In</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Demo credentials hint */}
        <View style={styles.demoBox}>
          <Text style={styles.demoText}>Demo: alex@example.com / password123</Text>
        </View>

        <TouchableOpacity onPress={() => navigation.navigate('Signup')} style={styles.switchLink}>
          <Text style={styles.switchText}>
            New to NGO Connect? <Text style={styles.switchHighlight}>Create account</Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.PRIMARY_BG },
  scroll: { flexGrow: 1, padding: 28, justifyContent: 'center' },
  logoContainer: { alignItems: 'center', marginBottom: 32 },
  logoCircle: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: COLORS.PEACH, alignItems: 'center', justifyContent: 'center',
    marginBottom: 12, elevation: 2,
    shadowColor: COLORS.CORAL, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8,
  },
  logoEmoji: { fontSize: 32 },
  appName: { fontSize: 22, fontWeight: '800', color: COLORS.TEXT_PRIMARY, letterSpacing: 0.5 },
  heading: { fontSize: 26, fontWeight: '800', color: COLORS.TEXT_PRIMARY, textAlign: 'center' },
  subtitle: { fontSize: 14, color: COLORS.TEXT_SECONDARY, textAlign: 'center', marginTop: 8, marginBottom: 32 },
  form: { gap: 16 },
  inputWrapper: {},
  label: { fontSize: 13, fontWeight: '600', color: COLORS.TEXT_PRIMARY, marginBottom: 6 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  forgot: { fontSize: 13, color: COLORS.SAGE, fontWeight: '600' },
  input: {
    backgroundColor: COLORS.INPUT_BG, borderRadius: 12, padding: 14,
    fontSize: 14, color: COLORS.TEXT_PRIMARY,
  },
  passwordRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.INPUT_BG, borderRadius: 12 },
  eyeBtn: { padding: 12 },
  eyeIcon: { fontSize: 16 },
  btn: {
    backgroundColor: COLORS.SAGE, borderRadius: 24, paddingVertical: 16,
    alignItems: 'center', marginTop: 8,
    elevation: 3, shadowColor: COLORS.SAGE, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8,
  },
  btnDisabled: { opacity: 0.7 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  demoBox: {
    backgroundColor: COLORS.MINT, borderRadius: 12, padding: 12, marginTop: 20, alignItems: 'center',
  },
  demoText: { fontSize: 12, color: COLORS.SAGE_DARK },
  switchLink: { marginTop: 24, alignItems: 'center' },
  switchText: { fontSize: 14, color: COLORS.TEXT_SECONDARY },
  switchHighlight: { color: COLORS.SAGE, fontWeight: '700' },
});

export default LoginScreen;
