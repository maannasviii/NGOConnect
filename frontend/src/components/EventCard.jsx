import React, { useEffect, useRef } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { COLORS } from '../constants/colors.js';
import { CATEGORY_COLORS } from '../constants/colors.js';
import { getLocationImage, defaultLocationImage } from '../constants/locationImages.js';

const EventCard = ({ event, onPress, style }) => {
  const scaleAnim = useRef(new Animated.Value(0.95)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      tension: 50,
      friction: 7,
      useNativeDriver: true,
    }).start();
    Animated.timing(opacityAnim, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();
  }, []);

  const catColors = CATEGORY_COLORS[event.category] || CATEGORY_COLORS.Environment;
  const isFree = !event.ticketPrice || event.ticketPrice === 0;
  const dateStr = event.date
    ? new Date(event.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    : '';

  return (
    <Animated.View style={[styles.container, { transform: [{ scale: scaleAnim }], opacity: opacityAnim }, style]}>
      <TouchableOpacity onPress={onPress} activeOpacity={0.9} style={styles.card}>
        {event.imageUrl ? (
          <Image source={{ uri: event.imageUrl }} style={styles.image} resizeMode="cover" />
        ) : event.location?.name && getLocationImage(event.location.name).uri !== defaultLocationImage.uri ? (
          <Image source={getLocationImage(event.location.name)} style={styles.image} resizeMode="cover" />
        ) : (
          <Image source={{ uri: `https://picsum.photos/seed/${encodeURIComponent(event.title || 'event')}/800/400` }} style={styles.image} resizeMode="cover" />
        )}

        {/* Category badge */}
        <View style={[styles.categoryBadge, { backgroundColor: catColors.bg }]}>
          <Text style={[styles.categoryText, { color: catColors.text }]}>
            {catColors.icon} {event.category}
          </Text>
        </View>

        {isFree && (
          <View style={styles.freeBadge}>
            <Text style={styles.freeText}>FREE</Text>
          </View>
        )}

        <View style={styles.content}>
          <Text style={styles.title} numberOfLines={2}>{event.title}</Text>
          {event.shortDescription && (
            <Text style={styles.description} numberOfLines={2}>{event.shortDescription}</Text>
          )}

          <View style={styles.metaRow}>
            <Text style={styles.metaText}>📅 {dateStr}</Text>
            {event.location?.name && (
              <Text style={styles.metaText} numberOfLines={1}>📍 {event.location.name}</Text>
            )}
          </View>

          <View style={styles.footer}>
            {event.organizer?.name && (
              <View style={styles.orgRow}>
                {event.organizer.logoUrl ? (
                  <Image source={{ uri: event.organizer.logoUrl }} style={styles.orgLogo} />
                ) : null}
                <Text style={styles.orgName} numberOfLines={1}>{event.organizer.name}</Text>
              </View>
            )}
            {event.spotsLeft !== undefined && (
              <Text style={styles.spots}>{event.spotsLeft} spots left</Text>
            )}
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: { marginBottom: 16 },
  card: {
    backgroundColor: COLORS.CARD_BG,
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: COLORS.SHADOW,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
  },
  image: { width: '100%', height: 180 },
  imagePlaceholder: {
    width: '100%', height: 180, alignItems: 'center', justifyContent: 'center',
  },
  placeholderIcon: { fontSize: 48 },
  categoryBadge: {
    position: 'absolute', top: 12, left: 12,
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20,
  },
  categoryText: { fontSize: 11, fontWeight: '600' },
  freeBadge: {
    position: 'absolute', top: 12, right: 12,
    backgroundColor: COLORS.SAGE, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20,
  },
  freeText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  content: { padding: 14 },
  title: { fontSize: 16, fontWeight: '700', color: COLORS.TEXT_PRIMARY, marginBottom: 4, lineHeight: 22 },
  description: { fontSize: 13, color: COLORS.TEXT_SECONDARY, lineHeight: 18, marginBottom: 8 },
  metaRow: { gap: 4, marginBottom: 10 },
  metaText: { fontSize: 12, color: COLORS.TEXT_SECONDARY },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  orgRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 },
  orgLogo: { width: 20, height: 20, borderRadius: 10 },
  orgName: { fontSize: 12, color: COLORS.TEXT_SECONDARY, flex: 1 },
  spots: { fontSize: 12, color: COLORS.SAGE, fontWeight: '600' },
});

export default EventCard;
