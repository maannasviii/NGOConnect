import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants/colors.js';

const DonationHistoryItem = ({ donation, style }) => {
  const dateStr = donation.createdAt
    ? new Date(donation.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    : '';

  return (
    <View style={[styles.item, style]}>
      <View style={styles.leftBar} />
      <View style={styles.content}>
        <Text style={styles.orgName}>{donation.organization?.name || 'Organization'}</Text>
        <Text style={styles.date}>{dateStr}</Text>
        {donation.message ? <Text style={styles.message}>"{donation.message}"</Text> : null}
      </View>
      <View style={styles.amountContainer}>
        <Text style={styles.amount}>${donation.amount}</Text>
        <Text style={[styles.status, donation.status === 'completed' ? styles.statusSuccess : styles.statusFail]}>
          {donation.status}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  item: {
    backgroundColor: COLORS.CARD_BG,
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    elevation: 1,
    shadowColor: COLORS.SHADOW,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 4,
  },
  leftBar: { width: 4, height: '100%', backgroundColor: COLORS.CORAL, borderRadius: 2, marginRight: 12 },
  content: { flex: 1 },
  orgName: { fontSize: 14, fontWeight: '700', color: COLORS.TEXT_PRIMARY, marginBottom: 2 },
  date: { fontSize: 12, color: COLORS.TEXT_SECONDARY },
  message: { fontSize: 11, color: COLORS.TEXT_SECONDARY, fontStyle: 'italic', marginTop: 4 },
  amountContainer: { alignItems: 'flex-end' },
  amount: { fontSize: 18, fontWeight: '700', color: COLORS.SAGE_DARK },
  status: { fontSize: 10, marginTop: 2, fontWeight: '600', textTransform: 'capitalize' },
  statusSuccess: { color: COLORS.SUCCESS },
  statusFail: { color: COLORS.ERROR },
});

export default DonationHistoryItem;
