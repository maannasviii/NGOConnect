import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS } from '../constants/colors.js';

const OrgCard = ({ org, onPress, style }) => {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.9} style={[styles.card, style]}>
      {org.logoUrl ? (
        <Image source={{ uri: org.logoUrl }} style={styles.logo} />
      ) : (
        <View style={styles.logoPlaceholder}>
          <Text style={styles.logoText}>{org.name?.[0] || '?'}</Text>
        </View>
      )}
      <Text style={styles.name} numberOfLines={2}>{org.name}</Text>
      {org.isVerified && <Text style={styles.verified}>✓ Verified</Text>}
      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <Text style={styles.statNumber}>{org.totalEvents || 0}</Text>
          <Text style={styles.statLabel}>Events</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.stat}>
          <Text style={styles.statNumber}>{org.totalVolunteers || 0}</Text>
          <Text style={styles.statLabel}>Volunteers</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.CARD_BG,
    borderRadius: 16,
    padding: 16,
    width: 160,
    marginRight: 12,
    alignItems: 'center',
    elevation: 2,
    shadowColor: COLORS.SHADOW,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 6,
  },
  logo: { width: 56, height: 56, borderRadius: 28, marginBottom: 8 },
  logoPlaceholder: {
    width: 56, height: 56, borderRadius: 28, backgroundColor: COLORS.MINT,
    alignItems: 'center', justifyContent: 'center', marginBottom: 8,
  },
  logoText: { fontSize: 22, fontWeight: '700', color: COLORS.SAGE_DARK },
  name: { fontSize: 13, fontWeight: '700', color: COLORS.TEXT_PRIMARY, textAlign: 'center', marginBottom: 4 },
  verified: { fontSize: 11, color: COLORS.SAGE, fontWeight: '600', marginBottom: 10 },
  statsRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  stat: { alignItems: 'center', flex: 1 },
  statNumber: { fontSize: 15, fontWeight: '700', color: COLORS.TEXT_PRIMARY },
  statLabel: { fontSize: 10, color: COLORS.TEXT_SECONDARY, marginTop: 2 },
  divider: { width: 1, height: 24, backgroundColor: COLORS.BORDER },
});

export default OrgCard;
