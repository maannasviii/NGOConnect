import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet,
  Alert, ActivityIndicator, KeyboardAvoidingView, Platform, Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../constants/colors.js';
import { DONATION_AMOUNTS } from '../constants/categories.js';
import { useAuth } from '../context/AuthContext.jsx';
import { getOrganizations } from '../services/orgService.js';
import { makeDonation } from '../services/donationService.js';

const DonationScreen = ({ route }) => {
  const preselectedOrgId = route?.params?.preselectedOrgId;
  const [orgs, setOrgs] = useState([]);
  const [selectedOrg, setSelectedOrg] = useState(null);
  const [selectedAmount, setSelectedAmount] = useState(50);
  const { isAuthenticated } = useAuth();
  const [customAmount, setCustomAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardName, setCardName] = useState('');
  const [donorEmail, setDonorEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [orgsLoading, setOrgsLoading] = useState(true);

  useEffect(() => {
    getOrganizations().then((res) => {
      const list = res.data.organizations || [];
      setOrgs(list);
      if (preselectedOrgId) {
        const found = list.find((o) => o._id === preselectedOrgId);
        if (found) setSelectedOrg(found);
      }
    }).catch(console.log).finally(() => setOrgsLoading(false));
  }, [preselectedOrgId]);

  const finalAmount = customAmount ? Number(customAmount) : selectedAmount;

  const handleDonate = async () => {
    if (!isAuthenticated) {
      return Alert.alert('Not signed in', 'Please sign in to donate to an organization.');
    }
    if (!selectedOrg) return Alert.alert('Select Organization', 'Please choose an organization to donate to.');
    if (!finalAmount || finalAmount < 1) return Alert.alert('Invalid Amount', 'Please enter a valid amount.');
    setLoading(true);
    try {
      await makeDonation({ organizationId: selectedOrg._id, amount: finalAmount, paymentMethod, donorEmail, cardDetails: { number: cardNumber, expiry: cardExpiry, cvv: cardCvv, name: cardName } });
      Alert.alert('Thank You! 💝', `Your ₹${finalAmount} donation to ${selectedOrg.name} was successful!`);
    } catch (err) {
      const serverMessage = err.response?.data?.message;
      const msg = serverMessage?.toLowerCase().includes('not authorized')
        ? 'Your session has expired or you are not signed in. Please log in again and try donating.'
        : serverMessage || 'Please try again.';
      Alert.alert('Donation Failed', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <LinearGradient colors={[COLORS.DARK, COLORS.DARK_BLUE]} style={styles.hero}>
          <Text style={styles.heroEmoji}>💝</Text>
          <Text style={styles.heroTitle}>Every Gift Creates Change</Text>
          <Text style={styles.heroSub}>Your generosity reaches those who need it most</Text>
        </LinearGradient>
        <View style={styles.body}>
          <Text style={styles.sectionTitle}>Choose an Organization</Text>
          {orgsLoading ? <ActivityIndicator color={COLORS.SAGE} /> : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {orgs.map((org) => (
                <TouchableOpacity key={org._id} style={[styles.orgCard, selectedOrg?._id === org._id && styles.orgCardSelected]} onPress={() => setSelectedOrg(org)} activeOpacity={0.85}>
                  {org.logoUrl ? <Image source={{ uri: org.logoUrl }} style={styles.orgLogo} /> : null}
                  <Text style={[styles.orgName, selectedOrg?._id === org._id && styles.orgNameSelected]} numberOfLines={2}>{org.name}</Text>
                  {selectedOrg?._id === org._id && <Text style={styles.selectedCheck}>✓</Text>}
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
          <Text style={styles.sectionTitle}>Choose an Amount</Text>
          <View style={styles.amountGrid}>
            {DONATION_AMOUNTS.map((amt) => (
              <TouchableOpacity key={amt} style={[styles.amountBtn, selectedAmount === amt && !customAmount && styles.amountBtnActive]} onPress={() => { setSelectedAmount(amt); setCustomAmount(''); }}>
              <Text style={[styles.amountText, selectedAmount === amt && !customAmount && styles.amountTextActive]}>₹{amt}</Text>
            </TouchableOpacity>
          ))}
          </View>
          <TextInput style={styles.input} value={customAmount} onChangeText={setCustomAmount} placeholder="Or enter custom amount (₹)" placeholderTextColor={COLORS.TEXT_LIGHT} keyboardType="numeric" />
          <Text style={styles.sectionTitle}>Payment Method</Text>
          <View style={styles.methodRow}>
            {['card', 'digital_wallet'].map((m) => (
              <TouchableOpacity key={m} style={[styles.methodBtn, paymentMethod === m && styles.methodBtnActive]} onPress={() => setPaymentMethod(m)}>
                <Text style={[styles.methodText, paymentMethod === m && styles.methodTextActive]}>{m === 'card' ? '💳 Card' : '📱 Wallet'}</Text>
              </TouchableOpacity>
            ))}
          </View>
          {paymentMethod === 'card' && (
            <View style={styles.cardForm}>
              <TextInput style={styles.input} value={cardNumber} onChangeText={setCardNumber} placeholder="Card Number" placeholderTextColor={COLORS.TEXT_LIGHT} keyboardType="number-pad" maxLength={19} />
              <View style={styles.cardRow}>
                <TextInput style={[styles.input, { flex: 1 }]} value={cardExpiry} onChangeText={setCardExpiry} placeholder="MM/YY" placeholderTextColor={COLORS.TEXT_LIGHT} maxLength={5} />
                <TextInput style={[styles.input, { flex: 1 }]} value={cardCvv} onChangeText={setCardCvv} placeholder="CVV" placeholderTextColor={COLORS.TEXT_LIGHT} keyboardType="number-pad" maxLength={4} secureTextEntry />
              </View>
              <TextInput style={styles.input} value={cardName} onChangeText={setCardName} placeholder="Cardholder Name" placeholderTextColor={COLORS.TEXT_LIGHT} />
              <TextInput style={styles.input} value={donorEmail} onChangeText={setDonorEmail} placeholder="Email for receipt" placeholderTextColor={COLORS.TEXT_LIGHT} keyboardType="email-address" autoCapitalize="none" />
            </View>
          )}
          {selectedOrg && (
            <View style={styles.summaryCard}>
              <Text style={styles.summaryLabel}>Donation Summary</Text>
              <View style={styles.summaryRow}><Text style={styles.summaryKey}>Organization</Text><Text style={styles.summaryVal}>{selectedOrg.name}</Text></View>
              <View style={styles.summaryRow}><Text style={styles.summaryKey}>Amount</Text><Text style={[styles.summaryVal, styles.summaryAmt]}>₹{finalAmount || 0}</Text></View>
            </View>
          )}
          <TouchableOpacity style={[styles.donateBtn, loading && styles.donateBtnDisabled]} onPress={handleDonate} disabled={loading} activeOpacity={0.85}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.donateBtnText}>♥ Complete Donation</Text>}
          </TouchableOpacity>
          <View style={styles.infoBox}>
            <Text style={styles.infoTitle}>How Your Donation Helps</Text>
            <Text style={styles.infoText}>Every contribution directly funds volunteer programs, community events, and social initiatives led by verified NGOs on our platform.</Text>
          </View>
          <Text style={styles.secureNote}>🔒 All donations are secure and 100% go to the organization</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.PRIMARY_BG },
  scroll: { paddingBottom: 40 },
  hero: { paddingTop: 64, paddingBottom: 36, paddingHorizontal: 24, alignItems: 'center' },
  heroEmoji: { fontSize: 44, marginBottom: 12 },
  heroTitle: { fontSize: 24, fontWeight: '800', color: '#fff', textAlign: 'center' },
  heroSub: { fontSize: 14, color: 'rgba(255,255,255,0.7)', textAlign: 'center', marginTop: 8 },
  body: { padding: 20 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: COLORS.TEXT_PRIMARY, marginBottom: 12, marginTop: 20 },
  orgCard: { width: 140, backgroundColor: COLORS.CARD_BG, borderRadius: 16, padding: 14, alignItems: 'center', marginRight: 12, borderWidth: 2, borderColor: 'transparent', elevation: 1 },
  orgCardSelected: { borderColor: COLORS.SAGE, backgroundColor: COLORS.MINT },
  orgLogo: { width: 48, height: 48, borderRadius: 24, marginBottom: 8 },
  orgName: { fontSize: 12, fontWeight: '600', color: COLORS.TEXT_PRIMARY, textAlign: 'center' },
  orgNameSelected: { color: COLORS.SAGE_DARK },
  selectedCheck: { fontSize: 16, color: COLORS.SAGE, marginTop: 6 },
  amountGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 12 },
  amountBtn: { borderRadius: 24, paddingHorizontal: 18, paddingVertical: 10, backgroundColor: COLORS.CARD_BG, borderWidth: 1.5, borderColor: COLORS.BORDER },
  amountBtnActive: { backgroundColor: COLORS.SAGE, borderColor: COLORS.SAGE },
  amountText: { fontSize: 15, fontWeight: '600', color: COLORS.TEXT_SECONDARY },
  amountTextActive: { color: '#fff' },
  methodRow: { flexDirection: 'row', gap: 12 },
  methodBtn: { flex: 1, padding: 14, borderRadius: 14, backgroundColor: COLORS.CARD_BG, borderWidth: 1.5, borderColor: COLORS.BORDER, alignItems: 'center' },
  methodBtnActive: { borderColor: COLORS.SAGE, backgroundColor: COLORS.MINT },
  methodText: { fontSize: 13, color: COLORS.TEXT_SECONDARY, fontWeight: '600' },
  methodTextActive: { color: COLORS.SAGE_DARK },
  cardForm: { gap: 12, marginTop: 8 },
  input: { backgroundColor: COLORS.INPUT_BG, borderRadius: 12, padding: 14, fontSize: 14, color: COLORS.TEXT_PRIMARY },
  cardRow: { flexDirection: 'row', gap: 12 },
  summaryCard: { backgroundColor: COLORS.CARD_BG, borderRadius: 16, padding: 16, marginTop: 20, elevation: 1 },
  summaryLabel: { fontSize: 14, fontWeight: '700', color: COLORS.TEXT_PRIMARY, marginBottom: 12 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  summaryKey: { fontSize: 13, color: COLORS.TEXT_SECONDARY },
  summaryVal: { fontSize: 13, fontWeight: '600', color: COLORS.TEXT_PRIMARY },
  summaryAmt: { fontSize: 18, color: COLORS.SAGE_DARK, fontWeight: '800' },
  donateBtn: { backgroundColor: COLORS.CORAL, borderRadius: 24, paddingVertical: 16, alignItems: 'center', marginTop: 20, elevation: 3 },
  donateBtnDisabled: { opacity: 0.7 },
  donateBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  infoBox: { backgroundColor: COLORS.MINT, borderRadius: 16, padding: 16, marginTop: 20 },
  infoTitle: { fontSize: 14, fontWeight: '700', color: COLORS.SAGE_DARK, marginBottom: 8 },
  infoText: { fontSize: 13, color: COLORS.TEXT_SECONDARY, lineHeight: 20 },
  secureNote: { textAlign: 'center', fontSize: 12, color: COLORS.TEXT_LIGHT, marginTop: 16 },
});

export default DonationScreen;
