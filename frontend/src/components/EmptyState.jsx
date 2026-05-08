import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors.js';

const EmptyState = ({ iconName = 'leaf', message = 'Nothing here yet', style }) => (
  <View style={[styles.container, style]}>
    <Ionicons name={iconName} size={48} color={COLORS.TEXT_SECONDARY} style={styles.icon} />
    <Text style={styles.message}>{message}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 48, paddingHorizontal: 32 },
  icon: { fontSize: 48, marginBottom: 16 },
  message: { fontSize: 15, color: COLORS.TEXT_SECONDARY, textAlign: 'center', lineHeight: 22 },
});

export default EmptyState;
