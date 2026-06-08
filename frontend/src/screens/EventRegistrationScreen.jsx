import React, { useState } from 'react';
import {
  View, Text, ScrollView, TextInput, TouchableOpacity, StyleSheet,
  Alert, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { COLORS } from '../constants/colors.js';
import { useAuth } from '../context/AuthContext.jsx';
import { registerForEvent } from '../services/userService.js';

const EventRegistrationScreen = ({ route, navigation }) => {
  const { eventId, eventTitle, eventDate, eventLocation } = route.params;
  const [numberOfPeople, setNumberOfPeople] = useState(1);
  const [emergencyContactName, setEmergencyContactName] = useState('');
  const [emergencyContactPhone, setEmergencyContactPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const { isAuthenticated } = useAuth();

  const dateStr = eventDate
    ? new Date(eventDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
    : '';

  const handleRegister = async () => {
    if (!isAuthenticated) {
      return Alert.alert('Not signed in', 'Please sign in to register for this event.');
    }

    setLoading(true);
    try {
      await registerForEvent({ eventId, numberOfPeople, emergencyContactName, emergencyContactPhone, notes });
      navigation.replace('RegistrationConfirmation', { eventTitle, eventDate });
    } catch (err) {
      const serverMessage = err.response?.data?.message;
      const msg = serverMessage?.toLowerCase().includes('not authorized')
        ? 'Your session has expired or you are not signed in. Please log in again and try registering.'
        : serverMessage || 'Registration failed. Please try again.';
      Alert.alert('Registration Failed', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.heading}>Event Registration</Text>

        {/* Summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle} numberOfLines={2}>{eventTitle}</Text>
          {dateStr ? <Text style={styles.summaryMeta}>📅 {dateStr}</Text> : null}
          {eventLocation ? <Text style={styles.summaryMeta}>📍 {eventLocation}</Text> : null}
        </View>

        <Text style={styles.label}>Number of People</Text>
        <View style={styles.counterRow}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
            <TouchableOpacity
              key={n}
              style={[styles.counterBtn, numberOfPeople === n && styles.counterBtnActive]}
              onPress={() => setNumberOfPeople(n)}
            >
              <Text style={[styles.counterText, numberOfPeople === n && styles.counterTextActive]}>{n}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Emergency Contact Name</Text>
        <TextInput style={styles.input} value={emergencyContactName} onChangeText={setEmergencyContactName}
          placeholder="e.g. Maria Rivera" placeholderTextColor={COLORS.TEXT_LIGHT} />

        <Text style={styles.label}>Emergency Contact Phone</Text>
        <TextInput style={styles.input} value={emergencyContactPhone} onChangeText={setEmergencyContactPhone}
          placeholder="+91-9876543210" placeholderTextColor={COLORS.TEXT_LIGHT} keyboardType="phone-pad" />

        <Text style={styles.label}>Notes / Special Requirements <Text style={styles.optional}>(optional)</Text></Text>
        <TextInput style={[styles.input, styles.textarea]} value={notes} onChangeText={setNotes}
          placeholder="e.g. I'll bring my own gloves, I have a nut allergy..."
          placeholderTextColor={COLORS.TEXT_LIGHT} multiline numberOfLines={4} textAlignVertical="top" />

        <TouchableOpacity
          style={[styles.btn, loading && styles.btnDisabled]}
          onPress={handleRegister} disabled={loading} activeOpacity={0.85}
        >
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>♥ Confirm Registration</Text>}
        </TouchableOpacity>

        <Text style={styles.disclaimer}>By registering, you agree to the event guidelines and code of conduct.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.PRIMARY_BG },
  scroll: { padding: 20, paddingTop: 56 },
  backBtn: { marginBottom: 16 },
  backText: { fontSize: 15, fontWeight: '600', color: COLORS.TEXT_SECONDARY },
  heading: { fontSize: 24, fontWeight: '800', color: COLORS.TEXT_PRIMARY, marginBottom: 20 },
  summaryCard: { backgroundColor: COLORS.CARD_BG, borderRadius: 16, padding: 16, marginBottom: 24, elevation: 1, shadowColor: COLORS.SHADOW, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 1, shadowRadius: 6 },
  summaryTitle: { fontSize: 16, fontWeight: '700', color: COLORS.TEXT_PRIMARY, marginBottom: 8 },
  summaryMeta: { fontSize: 13, color: COLORS.TEXT_SECONDARY, marginBottom: 4 },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.TEXT_PRIMARY, marginBottom: 8, marginTop: 16 },
  optional: { color: COLORS.TEXT_LIGHT, fontWeight: '400' },
  counterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  counterBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.INPUT_BG, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: COLORS.BORDER },
  counterBtnActive: { backgroundColor: COLORS.SAGE, borderColor: COLORS.SAGE },
  counterText: { fontSize: 14, color: COLORS.TEXT_SECONDARY, fontWeight: '600' },
  counterTextActive: { color: '#fff' },
  input: { backgroundColor: COLORS.INPUT_BG, borderRadius: 12, padding: 14, fontSize: 14, color: COLORS.TEXT_PRIMARY },
  textarea: { height: 100, textAlignVertical: 'top' },
  btn: { backgroundColor: COLORS.SAGE, borderRadius: 24, paddingVertical: 16, alignItems: 'center', marginTop: 24, elevation: 3 },
  btnDisabled: { opacity: 0.7 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  disclaimer: { fontSize: 12, color: COLORS.TEXT_LIGHT, textAlign: 'center', marginTop: 16, lineHeight: 18 },
});

export default EventRegistrationScreen;
