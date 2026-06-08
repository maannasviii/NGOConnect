import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, KeyboardAvoidingView, Platform, Alert, ActivityIndicator,
} from 'react-native';
import { COLORS } from '../constants/colors.js';
import { useAuth } from '../context/AuthContext.jsx';

// Role config — passed from LandingScreen via navigation params
const ROLE_CONFIG = {
  user: {
    label: 'Volunteer',
    emoji: '🌿',
    accentColor: COLORS.SAGE,
    tagline: 'Welcome back, changemaker!',
    showSignup: true,
    note: null,
  },
  ngo: {
    label: 'NGO / Organisation',
    emoji: '🏢',
    accentColor: '#9C6DB0',
    tagline: 'Manage your events & impact.',
    showSignup: true,
    note: 'Need to register your NGO? Sign up below.',
  },
  admin: {
    label: 'Super Admin',
    emoji: '👑',
    accentColor: '#4A90D9',
    tagline: 'Full platform control.',
    showSignup: false,
    note: 'Admin accounts are configured during platform setup.',
  },
};

const LoginScreen = ({ navigation, route }) => {
  const role = route?.params?.role || 'user';
  const config = ROLE_CONFIG[role] || ROLE_CONFIG.user;

  const { login } = useAuth();
  const [email, setEmail]           = useState('');
  const [password, setPassword]     = useState('');
  const [loading, setLoading]       = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      return Alert.alert('Missing Fields', 'Please enter your email and password.');
    }
    setLoading(true);
    try {
      await login(email.trim().toLowerCase(), password);
      // AuthContext sets isAuthenticated → AppNavigator handles redirect by role automatically
    } catch (err) {
      const msg = err?.response?.data?.message || 'Login failed. Please check your credentials.';
      Alert.alert('Login Failed', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

        {/* Back button — go back to Landing */}
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backArrow}>← Back</Text>
        </TouchableOpacity>

        {/* Logo */}
        <View style={styles.logoContainer}>
          <View style={[styles.logoCircle, { backgroundColor: COLORS.PEACH }]}>
            <Text style={styles.logoEmoji}>{config.emoji}</Text>
          </View>
          <Text style={styles.appName}>NGO Connect</Text>
          {/* Role pill */}
          <View style={[styles.rolePill, { backgroundColor: config.accentColor + '20' }]}>
            <Text style={[styles.rolePillText, { color: config.accentColor }]}>
              {config.label}
            </Text>
          </View>
        </View>

        <Text style={styles.heading}>Welcome Back</Text>
        <Text style={styles.subtitle}>{config.tagline}</Text>

        {/* Form */}
        <View style={styles.form}>
          <View style={styles.inputWrapper}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              placeholderTextColor={COLORS.TEXT_SECONDARY}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
            />
          </View>

          <View style={styles.inputWrapper}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.passwordRow}>
              <TextInput
                style={[styles.input, { flex: 1, borderRadius: 0, backgroundColor: 'transparent' }]}
                value={password}
                onChangeText={setPassword}
                placeholder="Enter your password"
                placeholderTextColor={COLORS.TEXT_SECONDARY}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeBtn}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Text style={styles.eyeIcon}>{showPassword ? '🙈' : '👁️'}</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Login button */}
          <TouchableOpacity
            style={[styles.btn, { backgroundColor: config.accentColor }, loading && styles.btnDisabled]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.btnText}>Sign In {config.emoji}</Text>
            }
          </TouchableOpacity>
        </View>

        {/* Note for NGO / Admin */}
        {config.note && (
          <View style={[styles.noteBox, { backgroundColor: config.accentColor + '12', borderColor: config.accentColor + '30' }]}>
            <Text style={[styles.noteText, { color: config.accentColor }]}>
              ℹ️  {config.note}
            </Text>
          </View>
        )}

        {/* Signup link */}
        {config.showSignup && (
          <TouchableOpacity
            onPress={() => role === 'ngo' ? navigation.navigate('NGORegistration') : navigation.navigate('Signup')}
            style={styles.switchLink}
          >
            <Text style={styles.switchText}>
              New to NGO Connect?{'  '}
              <Text style={[styles.switchHighlight, { color: config.accentColor }]}>
                Create account
              </Text>
            </Text>
          </TouchableOpacity>
        )}

      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.PRIMARY_BG },
  scroll: { flexGrow: 1, padding: 28, paddingTop: 16 },

  backBtn: { marginBottom: 8 },
  backArrow: { fontSize: 14, color: COLORS.TEXT_SECONDARY, fontWeight: '600' },

  logoContainer: { alignItems: 'center', marginBottom: 24, marginTop: 8 },
  logoCircle: {
    width: 72, height: 72, borderRadius: 36,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 12, elevation: 2,
    shadowColor: COLORS.CORAL, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8,
  },
  logoEmoji: { fontSize: 32 },
  appName: { fontSize: 22, fontWeight: '800', color: COLORS.TEXT_PRIMARY, letterSpacing: 0.5, marginBottom: 8 },
  rolePill: {
    paddingHorizontal: 14, paddingVertical: 5,
    borderRadius: 20,
  },
  rolePillText: { fontSize: 13, fontWeight: '700' },

  heading:  { fontSize: 26, fontWeight: '800', color: COLORS.TEXT_PRIMARY, textAlign: 'center' },
  subtitle: { fontSize: 14, color: COLORS.TEXT_SECONDARY, textAlign: 'center', marginTop: 6, marginBottom: 28 },

  form: { gap: 16 },
  inputWrapper: { gap: 6 },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.TEXT_PRIMARY },

  input: {
    backgroundColor: COLORS.INPUT_BG ?? '#F5F5F3',
    borderRadius: 12, padding: 14,
    fontSize: 14, color: COLORS.TEXT_PRIMARY,
  },

  passwordRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.INPUT_BG ?? '#F5F5F3',
    borderRadius: 12, paddingRight: 4,
  },
  eyeBtn: { padding: 12 },
  eyeIcon: { fontSize: 16 },

  btn: {
    borderRadius: 24, paddingVertical: 16,
    alignItems: 'center', marginTop: 8,
    elevation: 3,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8,
  },
  btnDisabled: { opacity: 0.7 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '700' },

  noteBox: {
    borderWidth: 1, borderRadius: 12,
    padding: 14, marginTop: 20,
  },
  noteText: { fontSize: 13, lineHeight: 18 },

  switchLink: { marginTop: 24, alignItems: 'center' },
  switchText: { fontSize: 14, color: COLORS.TEXT_SECONDARY },
  switchHighlight: { fontWeight: '700' },
});

export default LoginScreen;
