import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { COLORS } from '../constants/colors.js';

const LoadingSpinner = ({ size = 'large', style }) => (
  <View style={[styles.container, style]}>
    <ActivityIndicator size={size} color={COLORS.SAGE} />
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 40 },
});

export default LoadingSpinner;
