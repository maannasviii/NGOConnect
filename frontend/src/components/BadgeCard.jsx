import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { COLORS } from '../constants/colors.js';

const BadgeCard = ({ badge, style }) => {
  return (
    <View style={[styles.card, style]}>
      {badge.iconUrl && badge.iconUrl.startsWith('http') ? (
        <Image source={{ uri: badge.iconUrl }} style={styles.icon} />
      ) : (
        <View style={styles.iconPlaceholder}>
          <Text style={styles.iconEmoji}>{badge.emoji || badge.iconUrl || '🏅'}</Text>
        </View>
      )}
      <View style={styles.content}>
        <Text style={styles.name}>{badge.name}</Text>
        <Text style={styles.description}>{badge.description}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.CARD_BG,
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    elevation: 1,
    shadowColor: COLORS.SHADOW,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },
  icon: { width: 48, height: 48, borderRadius: 24, marginRight: 12 },
  iconPlaceholder: {
    width: 48, height: 48, borderRadius: 24, backgroundColor: COLORS.MINT,
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  iconEmoji: { fontSize: 24 },
  content: { flex: 1 },
  name: { fontSize: 14, fontWeight: '700', color: COLORS.TEXT_PRIMARY, marginBottom: 2 },
  description: { fontSize: 12, color: COLORS.TEXT_SECONDARY, lineHeight: 17 },
});

export default BadgeCard;
