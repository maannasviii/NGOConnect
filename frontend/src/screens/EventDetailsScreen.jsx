import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, Image, TouchableOpacity, StyleSheet, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, CATEGORY_COLORS } from '../constants/colors.js';
import { getLocationImage } from '../constants/locationImages.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { getEventById } from '../services/eventService.js';
import messageService from '../services/messageService.js';

const { width } = Dimensions.get('window');

const InfoRow = ({ icon, text }) => (
  <View style={styles.infoRow}>
    <Text style={styles.infoIcon}>{icon}</Text>
    <Text style={styles.infoText}>{text}</Text>
  </View>
);

const EventDetailsScreen = ({ route, navigation }) => {
  const { eventId } = route.params;
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [initializingChat, setInitializingChat] = useState(false);

  useEffect(() => {
    getEventById(eventId)
      .then((res) => setEvent(res.data.event))
      .catch((e) => console.log('EventDetails error:', e))
      .finally(() => setLoading(false));
  }, [eventId]);

  const handleMessagePress = async () => {
    if (!event?.organizer?.adminId || initializingChat) return;
    setInitializingChat(true);
    try {
      const res = await messageService.getOrCreateConversation(event.organizer.adminId);
      navigation.navigate('Chat', {
        conversationId: res.data.conversation._id,
        otherUser: { _id: event.organizer.adminId, fullName: event.organizer.name }
      });
    } catch (err) {
      console.error('Failed to init chat', err);
    } finally {
      setInitializingChat(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!event) return <View style={styles.root}><Text style={styles.error}>Event not found.</Text></View>;

  const catConfig = CATEGORY_COLORS[event.category] || CATEGORY_COLORS.Environment;
  const dateStr = new Date(event.date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const isFree = !event.ticketPrice || event.ticketPrice === 0;

  return (
    <View style={styles.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.heroContainer}>
          {event.location?.name
            ? <Image source={getLocationImage(event.location.name)} style={styles.heroImage} />
            : event.imageUrl
            ? <Image source={{ uri: event.imageUrl }} style={styles.heroImage} />
            : <LinearGradient colors={catConfig.gradient} style={styles.heroImage} />}
          <LinearGradient colors={['rgba(0,0,0,0.4)', 'transparent']} style={styles.heroOverlayTop} />
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backText}>←</Text>
          </TouchableOpacity>
          <View style={[styles.catBadge, { backgroundColor: catConfig.bg }]}>
            <Text style={[styles.catBadgeText, { color: catConfig.text }]}>{catConfig.icon} {event.category}</Text>
          </View>
        </View>
        <View style={styles.body}>
          <Text style={styles.title}>{event.title}</Text>
          <View style={styles.infoCard}>
            <InfoRow icon="📅" text={dateStr} />
            {event.time && <InfoRow icon="⏰" text={event.time} />}
            {event.location?.name && <InfoRow icon="📍" text={event.location.name} />}
            {event.ageGroup && <InfoRow icon="👥" text={`Age: ${event.ageGroup}`} />}
          </View>
          <Text style={styles.sectionTitle}>About This Event</Text>
          <Text style={styles.description}>{event.description}</Text>
          {event.tags?.length > 0 && (
            <View style={styles.tagsRow}>
              {event.tags.map((tag) => (
                <View key={tag} style={styles.tag}><Text style={styles.tagText}>#{tag}</Text></View>
              ))}
            </View>
          )}
          <View style={styles.statsCard}>
            <View style={styles.stat}>
              <Text style={styles.statNum}>{event.participantCount || 0}</Text>
              <Text style={styles.statLabel}>Joined</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={styles.statNum}>{event.spotsLeft ?? '∞'}</Text>
              <Text style={styles.statLabel}>Spots Left</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={styles.statNum}>{isFree ? 'Free' : `₹${event.ticketPrice}`}</Text>
              <Text style={styles.statLabel}>Entry</Text>
            </View>
          </View>
          {event.organizer && (
            <View>
              <Text style={styles.sectionTitle}>Organized By</Text>
              <TouchableOpacity
                style={styles.orgCard}
                onPress={() => navigation.navigate('OrgDetails', { orgId: event.organizer._id })}
                activeOpacity={0.9}
              >
                {event.organizer.logoUrl && <Image source={{ uri: event.organizer.logoUrl }} style={styles.orgLogo} />}
                <View style={styles.orgInfo}>
                  <Text style={styles.orgName}>{event.organizer.name}</Text>
                  {event.organizer.description && <Text style={styles.orgDesc} numberOfLines={2}>{event.organizer.description}</Text>}
                  <View style={styles.orgActions}>
                    <Text style={styles.viewOrg}>View Organization →</Text>
                    {event.organizer.adminId && (
                      <TouchableOpacity 
                        style={styles.messageBtn} 
                        onPress={handleMessagePress}
                        disabled={initializingChat}
                      >
                        <Text style={styles.messageBtnText}>
                          {initializingChat ? 'Opening...' : '💬 Message'}
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>
      <View style={styles.stickyBar}>
        <View>
          <Text style={styles.priceLabelSmall}>Entry Fee</Text>
          <Text style={styles.priceMain}>{isFree ? '🎉 Free' : `₹${event.ticketPrice}`}</Text>
        </View>
        <TouchableOpacity
          style={styles.registerBtn}
          onPress={() => navigation.navigate('EventRegistration', { eventId: event._id, eventTitle: event.title, eventDate: event.date, eventLocation: event.location?.name })}
          activeOpacity={0.85}
        >
          <Text style={styles.registerBtnText}>♥ Register for Event</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.PRIMARY_BG },
  scroll: { paddingBottom: 100 },
  heroContainer: { position: 'relative' },
  heroImage: { width, height: 260 },
  heroOverlayTop: { position: 'absolute', top: 0, left: 0, right: 0, height: 100 },
  backBtn: { position: 'absolute', top: 52, left: 16, backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: 20, width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  backText: { fontSize: 20, color: COLORS.TEXT_PRIMARY },
  catBadge: { position: 'absolute', bottom: 16, left: 16, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20 },
  catBadgeText: { fontSize: 12, fontWeight: '700' },
  body: { padding: 20 },
  title: { fontSize: 22, fontWeight: '800', color: COLORS.TEXT_PRIMARY, lineHeight: 30, marginBottom: 16 },
  infoCard: { backgroundColor: COLORS.CARD_BG, borderRadius: 16, padding: 16, gap: 10, marginBottom: 20, elevation: 1, shadowColor: COLORS.SHADOW, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 1, shadowRadius: 6 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  infoIcon: { fontSize: 16 },
  infoText: { fontSize: 14, color: COLORS.TEXT_PRIMARY, flex: 1 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: COLORS.TEXT_PRIMARY, marginBottom: 10 },
  description: { fontSize: 14, color: COLORS.TEXT_SECONDARY, lineHeight: 22, marginBottom: 16 },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  tag: { backgroundColor: COLORS.MINT, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5 },
  tagText: { fontSize: 12, color: COLORS.SAGE_DARK, fontWeight: '600' },
  statsCard: { backgroundColor: COLORS.CARD_BG, borderRadius: 16, padding: 20, flexDirection: 'row', justifyContent: 'space-around', marginBottom: 24, elevation: 1, shadowColor: COLORS.SHADOW, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 1, shadowRadius: 6 },
  stat: { alignItems: 'center' },
  statNum: { fontSize: 20, fontWeight: '800', color: COLORS.TEXT_PRIMARY },
  statLabel: { fontSize: 11, color: COLORS.TEXT_SECONDARY, marginTop: 3 },
  statDivider: { width: 1, backgroundColor: COLORS.BORDER },
  orgCard: { backgroundColor: COLORS.CARD_BG, borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 14, elevation: 1, marginBottom: 16, shadowColor: COLORS.SHADOW, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 1, shadowRadius: 6 },
  orgLogo: { width: 52, height: 52, borderRadius: 26 },
  orgInfo: { flex: 1 },
  orgName: { fontSize: 15, fontWeight: '700', color: COLORS.TEXT_PRIMARY, marginBottom: 3 },
  orgDesc: { fontSize: 12, color: COLORS.TEXT_SECONDARY, marginBottom: 6 },
  orgActions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
  viewOrg: { fontSize: 12, color: COLORS.SAGE, fontWeight: '600' },
  messageBtn: { backgroundColor: '#F0F8F6', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  messageBtnText: { fontSize: 12, color: COLORS.SAGE_DARK, fontWeight: '600' },
  error: { padding: 24, textAlign: 'center', color: COLORS.TEXT_SECONDARY },
  stickyBar: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: COLORS.CARD_BG, paddingHorizontal: 20, paddingVertical: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: COLORS.BORDER, elevation: 10 },
  priceLabelSmall: { fontSize: 11, color: COLORS.TEXT_SECONDARY },
  priceMain: { fontSize: 18, fontWeight: '800', color: COLORS.TEXT_PRIMARY },
  registerBtn: { backgroundColor: COLORS.SAGE, borderRadius: 24, paddingVertical: 14, paddingHorizontal: 24 },
  registerBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});

export default EventDetailsScreen;
