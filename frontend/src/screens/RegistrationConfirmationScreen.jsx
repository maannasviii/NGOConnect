import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { COLORS } from '../constants/colors.js';

const RegistrationConfirmationScreen = ({ route, navigation }) => {
  const { eventTitle, eventDate } = route.params || {};
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const dateStr = eventDate
    ? new Date(eventDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
    : '';

  useEffect(() => {
    Animated.sequence([
      Animated.spring(scaleAnim, { toValue: 1, tension: 50, friction: 5, useNativeDriver: true }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <View style={styles.root}>
      <Animated.View style={[styles.checkContainer, { transform: [{ scale: scaleAnim }] }]}>
        <Text style={styles.checkIcon}>✅</Text>
      </Animated.View>

      <Animated.View style={{ opacity: fadeAnim, alignItems: 'center' }}>
        <Text style={styles.heading}>You're All Set!</Text>
        <Text style={styles.message}>
          {eventTitle
            ? `See you at "${eventTitle}"${dateStr ? ` on ${dateStr}` : ''}!`
            : 'Your registration is confirmed!'}
        </Text>
        <Text style={styles.sub}>A confirmation has been sent to your email. We can't wait to see you there 🌿</Text>
      </Animated.View>

      <View style={styles.buttons}>
        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={() => navigation.navigate('HomeMain')}
          activeOpacity={0.85}
        >
          <Text style={styles.primaryBtnText}>← Back to Home</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.secondaryBtn}
          onPress={() => navigation.goBack()}
          activeOpacity={0.85}
        >
          <Text style={styles.secondaryBtnText}>View Event Details</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.PRIMARY_BG, alignItems: 'center', justifyContent: 'center', padding: 32 },
  checkContainer: { marginBottom: 32 },
  checkIcon: { fontSize: 80 },
  heading: { fontSize: 28, fontWeight: '800', color: COLORS.TEXT_PRIMARY, textAlign: 'center', marginBottom: 12 },
  message: { fontSize: 16, color: COLORS.TEXT_SECONDARY, textAlign: 'center', lineHeight: 24, marginBottom: 10 },
  sub: { fontSize: 13, color: COLORS.TEXT_LIGHT, textAlign: 'center', lineHeight: 20, marginBottom: 48 },
  buttons: { width: '100%', gap: 12 },
  primaryBtn: { backgroundColor: COLORS.SAGE, borderRadius: 24, paddingVertical: 16, alignItems: 'center', elevation: 3 },
  primaryBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  secondaryBtn: { backgroundColor: COLORS.CARD_BG, borderRadius: 24, paddingVertical: 16, alignItems: 'center', borderWidth: 1.5, borderColor: COLORS.BORDER },
  secondaryBtnText: { color: COLORS.TEXT_PRIMARY, fontSize: 15, fontWeight: '600' },
});

export default RegistrationConfirmationScreen;
