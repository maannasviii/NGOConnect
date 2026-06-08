import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ActivityIndicator, KeyboardAvoidingView, Platform,
  ScrollView, Animated, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import { COLORS } from '../constants/colors';

export default function SignupScreen({ navigation }) {
  const { register } = useAuth();

  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirmPassword: '' });
  const [showPass, setShowPass]        = useState(false);
  const [showConfirm, setShowConfirm]  = useState(false);
  const [loading, setLoading]          = useState(false);
  const [errors, setErrors]            = useState({});

  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
    ]).start();
  }, []);

  const set = (key, val) => {
    setForm((p) => ({ ...p, [key]: val }));
    setErrors((p) => ({ ...p, [key]: '' }));
  };

  const validate = () => {
    const e = {};
    if (!form.fullName.trim())
      e.fullName = 'Full name is required';
    if (!form.email.trim())
      e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email))
      e.email = 'Enter a valid email';
    if (!form.password)
      e.password = 'Password is required';
    else if (form.password.length < 6)
      e.password = 'Password must be at least 6 characters';
    if (!form.confirmPassword)
      e.confirmPassword = 'Please confirm your password';
    else if (form.password !== form.confirmPassword)
      e.confirmPassword = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSignup = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await register(form.fullName.trim(), form.email.trim().toLowerCase(), form.password);
      // AuthContext sets isAuthenticated → AppNavigator auto-navigates to Home
    } catch (err) {
      console.log('Signup error:', err);
      const msg = err?.response?.data?.message || err?.message || 'Sign up failed. Please try again.';
      Alert.alert('Sign Up Failed', msg);
    } finally {
      setLoading(false);
    }
  };

  const fields = [
{
key: 'fullName',
label: 'Full Name',
placeholder: 'Your full name',
icon: 'person-outline',
keyboard: 'default',
capitalize: 'words',
},
{
key: 'email',
label: 'Email Address',
placeholder: 'your@email.com',
icon: 'mail-outline',
keyboard: 'email-address',
capitalize: 'none',
},
];

return ( <SafeAreaView style={styles.container}>
<LinearGradient
colors={[COLORS.PRIMARY_BG, COLORS.MINT]}
style={StyleSheet.absoluteFill}
/>

  <KeyboardAvoidingView
    style={{ flex: 1 }}
    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
  >
    <ScrollView
      contentContainerStyle={styles.scroll}
      keyboardShouldPersistTaps="handled"
    >
      {/* Back button */}
      <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={styles.backBtn}
      >
        <Ionicons
          name="arrow-back"
          size={22}
          color={COLORS.TEXT_PRIMARY}
        />
      </TouchableOpacity>

      <Animated.View
        style={{
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        }}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerEmoji}>🌿</Text>
          <Text style={styles.title}>Join NGO Connect</Text>
          <Text style={styles.tagline}>
            Be part of something meaningful. Every action counts 💝
          </Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          {/* Full Name + Email */}
          {fields.map(
            ({
              key,
              label,
              placeholder,
              icon,
              keyboard,
              capitalize,
            }) => (
              <View key={key} style={styles.fieldWrap}>
                <Text style={styles.fieldLabel}>{label}</Text>

                <View
                  style={[
                    styles.inputRow,
                    errors[key] && styles.inputError,
                  ]}
                >
                  <Ionicons
                    name={icon}
                    size={18}
                    color={
                      errors[key]
                        ? COLORS.ERROR
                        : COLORS.TEXT_SECONDARY
                    }
                  />

                  <TextInput
                    style={styles.input}
                    placeholder={placeholder}
                    placeholderTextColor={COLORS.TEXT_LIGHT}
                    value={form[key]}
                    onChangeText={(v) => set(key, v)}
                    keyboardType={keyboard}
                    autoCapitalize={capitalize}
                    autoComplete={
                      key === 'email' ? 'email' : 'name'
                    }
                  />
                </View>

                {errors[key] ? (
                  <Text style={styles.errorText}>
                    {errors[key]}
                  </Text>
                ) : null}
              </View>
            )
          )}

          {/* Password */}
          <View style={styles.fieldWrap}>
            <Text style={styles.fieldLabel}>Password</Text>

            <View
              style={[
                styles.inputRow,
                errors.password && styles.inputError,
              ]}
            >
              <Ionicons
                name="lock-closed-outline"
                size={18}
                color={
                  errors.password
                    ? COLORS.ERROR
                    : COLORS.TEXT_SECONDARY
                }
              />

              <TextInput
                style={styles.input}
                placeholder="Min. 6 characters"
                placeholderTextColor={COLORS.TEXT_LIGHT}
                value={form.password}
                onChangeText={(v) => set('password', v)}
                secureTextEntry={!showPass}
                autoCapitalize="none"
              />

              <TouchableOpacity
                onPress={() => setShowPass((p) => !p)}
              >
                <Ionicons
                  name={
                    showPass
                      ? 'eye-off-outline'
                      : 'eye-outline'
                  }
                  size={18}
                  color={COLORS.TEXT_SECONDARY}
                />
              </TouchableOpacity>
            </View>

            {errors.password ? (
              <Text style={styles.errorText}>
                {errors.password}
              </Text>
            ) : null}
          </View>

          {/* Confirm Password */}
          <View style={styles.fieldWrap}>
            <Text style={styles.fieldLabel}>
              Confirm Password
            </Text>

            <View
              style={[
                styles.inputRow,
                errors.confirmPassword &&
                  styles.inputError,
              ]}
            >
              <Ionicons
                name="lock-closed-outline"
                size={18}
                color={
                  errors.confirmPassword
                    ? COLORS.ERROR
                    : COLORS.TEXT_SECONDARY
                }
              />

              <TextInput
                style={styles.input}
                placeholder="Re-enter your password"
                placeholderTextColor={COLORS.TEXT_LIGHT}
                value={form.confirmPassword}
                onChangeText={(v) =>
                  set('confirmPassword', v)
                }
                secureTextEntry={!showConfirm}
                autoCapitalize="none"
              />

              <TouchableOpacity
                onPress={() =>
                  setShowConfirm((p) => !p)
                }
              >
                <Ionicons
                  name={
                    showConfirm
                      ? 'eye-off-outline'
                      : 'eye-outline'
                  }
                  size={18}
                  color={COLORS.TEXT_SECONDARY}
                />
              </TouchableOpacity>
            </View>

            {errors.confirmPassword ? (
              <Text style={styles.errorText}>
                {errors.confirmPassword}
              </Text>
            ) : null}
          </View>

          {/* Password Strength */}
          {form.password.length > 0 && (
            <View style={styles.strengthRow}>
              {[1, 2, 3, 4].map((i) => (
                <View
                  key={i}
                  style={[
                    styles.strengthBar,
                    {
                      backgroundColor:
                        form.password.length >= i * 3
                          ? COLORS.SAGE
                          : COLORS.BORDER,
                    },
                  ]}
                />
              ))}

              <Text style={styles.strengthLabel}>
                {form.password.length < 6
                  ? 'Too short'
                  : form.password.length < 9
                  ? 'Good'
                  : form.password.length < 12
                  ? 'Strong'
                  : 'Very strong'}
              </Text>
            </View>
          )}

          {/* Signup Button */}
          <TouchableOpacity
            style={[
              styles.signupBtn,
              loading && styles.signupBtnDisabled,
            ]}
            onPress={handleSignup}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator
                color={COLORS.TEXT_WHITE}
              />
            ) : (
              <Text style={styles.signupBtnText}>
                Create Account 🌿
              </Text>
            )}
          </TouchableOpacity>

          {/* Terms */}
          <Text style={styles.terms}>
            By signing up, you agree to our Terms of
            Service and Privacy Policy
          </Text>

          {/* Login */}
          <View style={styles.loginRow}>
            <Text style={styles.loginText}>
              Already have an account?{' '}
            </Text>

            <TouchableOpacity
              onPress={() =>
                navigation.navigate('Login', {
                  role: 'user',
                })
              }
            >
              <Text style={styles.loginLink}>
                Sign In
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Animated.View>
    </ScrollView>
  </KeyboardAvoidingView>
  
</SafeAreaView>
);

}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.PRIMARY_BG,
  },

  scroll: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingBottom: 40,
  },

  backBtn: {
    marginTop: 12,
    marginBottom: 8,
    width: 40,
    height: 40,
    justifyContent: 'center',
  },

  header: {
    alignItems: 'center',
    marginBottom: 32,
    marginTop: 8,
  },

  headerEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },

  title: {
    fontSize: 30,
    fontWeight: '800',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 6,
  },

  tagline: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
  },

  form: {
    gap: 14,
  },

  fieldWrap: {
    gap: 6,
  },

  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.TEXT_PRIMARY,
    marginLeft: 2,
  },

  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
     backgroundColor: COLORS.INPUT_BG,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1.5,
    borderColor: COLORS.BORDER,

    elevation: 1,
    shadowColor: COLORS.SHADOW,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
  },

  inputError: {
    borderColor: COLORS.ERROR,
  },

  input: {
    flex: 1,
    fontSize: 15,
    color: COLORS.TEXT_PRIMARY,
  },

  errorText: {
    fontSize: 12,
    color: COLORS.ERROR,
    marginLeft: 4,
  },

  strengthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },

  strengthBar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },

  strengthLabel: {
    fontSize: 11,
    color: COLORS.TEXT_SECONDARY,
    marginLeft: 4,
    width: 70,
  },

  signupBtn: {
    backgroundColor: COLORS.CORAL,
    borderRadius: 28,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,

    elevation: 3,
    shadowColor: COLORS.CORAL,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },

  signupBtnDisabled: {
    opacity: 0.7,
  },

  signupBtnText: {
    color: COLORS.TEXT_WHITE,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },

  terms: {
    fontSize: 11,
    color: COLORS.TEXT_LIGHT,
    textAlign: 'center',
    lineHeight: 16,
  },

  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },

  loginText: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
  },

  loginLink: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.CORAL_DARK,
  },
});