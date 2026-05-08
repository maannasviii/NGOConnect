import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../constants/colors.js';

const CategoryCard = ({ category, eventCount, onPress, style }) => {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85} style={[styles.wrapper, style]}>
      <LinearGradient
        colors={category.gradient || ['#D2E0D3', '#97B3AE']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.card}
      >
        <Ionicons name={category.iconName || 'folder'} size={32} color={category.textColor || COLORS.DARK} style={styles.icon} />
        <Text style={[styles.name, { color: category.textColor || COLORS.DARK }]}>{category.name}</Text>
        {eventCount !== undefined && (
          <Text style={[styles.count, { color: category.textColor || COLORS.TEXT_SECONDARY }]}>
            {eventCount} event{eventCount !== 1 ? 's' : ''}
          </Text>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  wrapper: { flex: 1, margin: 6 },
  card: {
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
    minHeight: 110,
    justifyContent: 'center',
    elevation: 1,
    shadowColor: COLORS.SHADOW,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 4,
  },
  icon: { fontSize: 32, marginBottom: 6 },
  name: { fontSize: 14, fontWeight: '700', textAlign: 'center' },
  count: { fontSize: 11, marginTop: 3, opacity: 0.8 },
});

export default CategoryCard;
