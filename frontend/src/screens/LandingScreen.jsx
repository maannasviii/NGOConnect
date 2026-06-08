import React, { useRef, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  Animated, Dimensions, StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

const ROLES = [
  {
    key: 'user',
    label: 'Volunteer',
    subtitle: 'Discover events & donate to causes',
    emoji: '🌿',
    gradient: ['#D2E0D3', '#C8E6C9'],
    accentColor: '#4A7C6F',
  },
  {
    key: 'ngo',
    label: 'NGO / Organisation',
    subtitle: 'Manage events & volunteers',
    emoji: '🏢',
    gradient: ['#E1BEE7', '#D1C4E9'],
    accentColor: '#6A4C93',
  },
  {
    key: 'admin',
    label: 'Super Admin',
    subtitle: 'Full platform control',
    emoji: '👑',
    gradient: ['#BBDEFB', '#B3E5FC'],
    accentColor: '#1A5276',
  },
];

const RoleCard = ({ role, index, onSelect }) => {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(anim, {
      toValue: 1,
      delay: 400 + index * 130,
      tension: 55,
      friction: 8,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <Animated.View style={{
      opacity: anim,
      transform: [{
        translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [50, 0] }),
      }],
    }}>
      <TouchableOpacity onPress={() => onSelect(role.key)} activeOpacity={0.82}>
        <LinearGradient
          colors={role.gradient}
          style={styles.roleCard}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.roleCardLeft}>
            <Text style={styles.roleEmoji}>{role.emoji}</Text>
            <View>
              <Text style={[styles.roleLabel, { color: role.accentColor }]}>{role.label}</Text>
              <Text style={[styles.roleSub, { color: role.accentColor + 'BB' }]}>{role.subtitle}</Text>
            </View>
          </View>
          <Text style={[styles.roleArrow, { color: role.accentColor }]}>›</Text>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
};

const LandingScreen = ({ navigation }) => {
  const titleAnim    = useRef(new Animated.Value(0)).current;
  const subtitleAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(titleAnim,    { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(subtitleAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
    ]).start();
  }, []);

  const handleSelect = (role) => {
    navigation.navigate('Login', { role });
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#2C3333" />

      <LinearGradient
        colors={['#2C3333', '#2E4057', '#1A3A4A']}
        style={StyleSheet.absoluteFill}
      />

      {/* Soft background circles */}
      <View style={styles.bgCircle1} />
      <View style={styles.bgCircle2} />

      <SafeAreaView style={styles.safe}>

        {/* Hero section */}
        <Animated.View style={[styles.hero, {
          opacity: titleAnim,
          transform: [{ translateY: titleAnim.interpolate({ inputRange: [0, 1], outputRange: [-24, 0] }) }],
        }]}>
          <Text style={styles.heroEmoji}>🌍</Text>
          <Text style={styles.heroTitle}>NGO Connect</Text>
          <Animated.Text style={[styles.heroTagline, { opacity: subtitleAnim }]}>
            Awaken the spirit of humanity
          </Animated.Text>
        </Animated.View>

        {/* Role cards */}
        <View style={styles.cardsSection}>
          <Text style={styles.continueAs}>Continue as</Text>
          {ROLES.map((role, i) => (
            <RoleCard
              key={role.key}
              role={role}
              index={i}
              onSelect={handleSelect}
            />
          ))}
        </View>

        {/* Footer hint */}
        <Text style={styles.footerHint}>
          New to NGO Connect? Select Volunteer above and tap Create account 🌱
        </Text>

      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1, paddingHorizontal: 24, justifyContent: 'space-between', paddingBottom: 24 },

  bgCircle1: {
    position: 'absolute', width: 280, height: 280, borderRadius: 140,
    backgroundColor: 'rgba(151,179,174,0.07)', top: -60, right: -80,
  },
  bgCircle2: {
    position: 'absolute', width: 200, height: 200, borderRadius: 100,
    backgroundColor: 'rgba(151,179,174,0.05)', bottom: 80, left: -60,
  },

  hero: { alignItems: 'center', paddingTop: 40 },
  heroEmoji:   { fontSize: 56, marginBottom: 12 },
  heroTitle:   { fontSize: 36, fontWeight: '800', color: '#FFFFFF', letterSpacing: 0.5 },
  heroTagline: { fontSize: 15, color: 'rgba(255,255,255,0.6)', marginTop: 8, fontStyle: 'italic' },

  cardsSection: { gap: 12 },
  continueAs: {
    fontSize: 11, color: 'rgba(255,255,255,0.45)',
    textTransform: 'uppercase', letterSpacing: 1.5,
    fontWeight: '600', marginBottom: 4,
  },

  roleCard: {
    borderRadius: 18,
    paddingVertical: 18, paddingHorizontal: 20,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    elevation: 4,
    shadowColor: '#000', shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15, shadowRadius: 8,
  },
  roleCardLeft: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  roleEmoji:    { fontSize: 26 },
  roleLabel:    { fontSize: 16, fontWeight: '700', marginBottom: 2 },
  roleSub:      { fontSize: 12 },
  roleArrow:    { fontSize: 28, fontWeight: '300', marginRight: 4 },

  footerHint: {
    textAlign: 'center',
    color: 'rgba(255,255,255,0.35)',
    fontSize: 12,
    lineHeight: 18,
  },
});

export default LandingScreen;
