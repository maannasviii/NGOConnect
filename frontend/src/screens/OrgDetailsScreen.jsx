import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Image, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../constants/colors.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import EventCard from '../components/EventCard.jsx';
import { getOrganizationById, getOrgEvents, getOrgPastActivities } from '../services/orgService.js';
import messageService from '../services/messageService.js';

const { width } = Dimensions.get('window');

const OrgDetailsScreen = ({ route, navigation }) => {
  const { orgId } = route.params;
  const [org, setOrg] = useState(null);
  const [events, setEvents] = useState([]);
  const [pastActivities, setPastActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [initializingChat, setInitializingChat] = useState(false);

  useEffect(() => {
    Promise.allSettled([
      getOrganizationById(orgId),
      getOrgEvents(orgId),
      getOrgPastActivities(orgId),
    ]).then(([orgRes, evRes, paRes]) => {
      if (orgRes.status === 'fulfilled') setOrg(orgRes.value.data.organization);
      if (evRes.status === 'fulfilled') setEvents(evRes.value.data.events || []);
      if (paRes.status === 'fulfilled') setPastActivities(paRes.value.data.pastActivities || []);
    }).finally(() => setLoading(false));
  }, [orgId]);

  const handleMessagePress = async () => {
    if (!org?.adminId || initializingChat) return;
    setInitializingChat(true);
    try {
      const res = await messageService.getOrCreateConversation(org.adminId);
      navigation.navigate('Chat', {
        conversationId: res.data.conversation._id,
        otherUser: { _id: org.adminId, fullName: org.name }
      });
    } catch (err) {
      console.error('Failed to init chat', err);
    } finally {
      setInitializingChat(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!org) return <View style={styles.root}><Text style={styles.error}>Organization not found.</Text></View>;

  return (
    <View style={styles.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Cover + Back */}
        <View style={styles.coverContainer}>
          {org.coverImageUrl
            ? <Image source={{ uri: org.coverImageUrl }} style={styles.cover} />
            : <LinearGradient colors={[COLORS.MINT, COLORS.SAGE_LIGHT]} style={styles.cover} />}
          <LinearGradient colors={['rgba(44,51,51,0.5)', 'transparent']} style={styles.coverOverlay} />
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backText}>←</Text>
          </TouchableOpacity>
        </View>

        {/* Logo + Name */}
        <View style={styles.headerRow}>
          {org.logoUrl
            ? <Image source={{ uri: org.logoUrl }} style={styles.logo} />
            : <View style={styles.logoPlaceholder}><Text style={styles.logoText}>{org.name?.[0]}</Text></View>}
          <View style={styles.headerInfo}>
            <Text style={styles.orgName}>{org.name}</Text>
            {org.location ? <Text style={styles.location}>📍 {org.location}</Text> : null}
            {org.isVerified ? <Text style={styles.verified}>✓ Verified NGO</Text> : null}
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.stat}><Text style={styles.statNum}>{org.totalEvents}</Text><Text style={styles.statLabel}>Events</Text></View>
          <View style={styles.statDivider} />
          <View style={styles.stat}><Text style={styles.statNum}>{org.totalVolunteers}</Text><Text style={styles.statLabel}>Volunteers</Text></View>
          <View style={styles.statDivider} />
          <View style={styles.stat}><Text style={styles.statNum}>{org.foundedYear || '–'}</Text><Text style={styles.statLabel}>Founded</Text></View>
        </View>

        <View style={styles.body}>
          {/* Mission */}
          {org.mission && (
            <View style={styles.missionCard}>
              <Text style={styles.missionLabel}>🎯 Our Mission</Text>
              <Text style={styles.missionText}>{org.mission}</Text>
            </View>
          )}

          {/* About */}
          {org.description && (
            <View>
              <Text style={styles.sectionTitle}>About Us</Text>
              <Text style={styles.description}>{org.description}</Text>
            </View>
          )}

          {/* Founder */}
          {org.founderName && (
            <View>
              <Text style={styles.sectionTitle}>Our Founder</Text>
              <View style={styles.founderCard}>
                {org.founderAvatarUrl
                  ? <Image source={{ uri: org.founderAvatarUrl }} style={styles.founderAvatar} />
                  : <View style={styles.founderAvatarPlaceholder}><Text style={styles.founderInitial}>{org.founderName?.[0]}</Text></View>}
                <View>
                  <Text style={styles.founderName}>{org.founderName}</Text>
                  <Text style={styles.founderTitle}>Founder & Director</Text>
                </View>
              </View>
            </View>
          )}

          {/* Events */}
          {events.length > 0 && (
            <View>
              <Text style={styles.sectionTitle}>Featured Events</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {events.slice(0, 4).map((event) => (
                  <EventCard
                    key={event._id}
                    event={event}
                    onPress={() => navigation.navigate('EventDetails', { eventId: event._id })}
                    style={styles.eventCard}
                  />
                ))}
              </ScrollView>
            </View>
          )}

          {/* Past Activities */}
          {pastActivities.length > 0 && (
            <View>
              <Text style={styles.sectionTitle}>Past Activities</Text>
              {pastActivities.map((act, i) => (
                <View key={i} style={styles.activityCard}>
                  {act.imageUrl && <Image source={{ uri: act.imageUrl }} style={styles.activityImage} />}
                  <View style={styles.activityBody}>
                    <Text style={styles.activityTitle}>{act.title}</Text>
                    {act.impactMetric && <Text style={styles.impactMetric}>🌟 {act.impactMetric}</Text>}
                    {act.description && <Text style={styles.activityDesc} numberOfLines={3}>{act.description}</Text>}
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* Contact */}
          <View style={styles.contactCard}>
            <Text style={styles.sectionTitle}>Get in Touch</Text>
            {org.contactEmail ? <Text style={styles.contactItem}>✉️  {org.contactEmail}</Text> : null}
            {org.contactPhone ? <Text style={styles.contactItem}>📞  {org.contactPhone}</Text> : null}
            {org.website ? <Text style={styles.contactItem}>🌐  {org.website}</Text> : null}
            
            {org.adminId && (
              <TouchableOpacity 
                style={styles.messageBtnLarge} 
                onPress={handleMessagePress}
                disabled={initializingChat}
              >
                <Text style={styles.messageBtnLargeText}>
                  {initializingChat ? 'Opening Chat...' : '💬 Message NGO'}
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Support Button */}
          <TouchableOpacity
            style={styles.supportBtn}
            onPress={() => navigation.navigate('Donate', { preselectedOrgId: org._id })}
            activeOpacity={0.85}
          >
            <Text style={styles.supportBtnText}>♥ Support This Organization</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.PRIMARY_BG },
  scroll: { paddingBottom: 40 },
  coverContainer: { position: 'relative' },
  cover: { width, height: 220 },
  coverOverlay: { position: 'absolute', top: 0, left: 0, right: 0, height: 220 },
  backBtn: { position: 'absolute', top: 52, left: 16, backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: 20, width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  backText: { fontSize: 20 },
  headerRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 16, gap: 16 },
  logo: { width: 72, height: 72, borderRadius: 36, borderWidth: 3, borderColor: '#fff', marginTop: -36, elevation: 4 },
  logoPlaceholder: { width: 72, height: 72, borderRadius: 36, backgroundColor: COLORS.MINT, alignItems: 'center', justifyContent: 'center', marginTop: -36, borderWidth: 3, borderColor: '#fff' },
  logoText: { fontSize: 28, fontWeight: '700', color: COLORS.SAGE_DARK },
  headerInfo: { flex: 1, paddingTop: 8 },
  orgName: { fontSize: 20, fontWeight: '800', color: COLORS.TEXT_PRIMARY },
  location: { fontSize: 12, color: COLORS.TEXT_SECONDARY, marginTop: 3 },
  verified: { fontSize: 12, color: COLORS.SAGE, fontWeight: '600', marginTop: 3 },
  messageBtn: { backgroundColor: '#F0F8F6', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, alignSelf: 'flex-start', marginTop: 8 },
  messageBtnText: { fontSize: 12, color: COLORS.SAGE_DARK, fontWeight: '600' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around', backgroundColor: COLORS.CARD_BG, marginHorizontal: 20, borderRadius: 16, padding: 18, marginTop: 16, elevation: 1, shadowColor: COLORS.SHADOW, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 1, shadowRadius: 6 },
  stat: { alignItems: 'center' },
  statNum: { fontSize: 20, fontWeight: '800', color: COLORS.TEXT_PRIMARY },
  statLabel: { fontSize: 11, color: COLORS.TEXT_SECONDARY, marginTop: 3 },
  statDivider: { width: 1, backgroundColor: COLORS.BORDER },
  body: { padding: 20 },
  missionCard: { backgroundColor: COLORS.MINT, borderRadius: 16, padding: 18, marginBottom: 20 },
  missionLabel: { fontSize: 13, fontWeight: '700', color: COLORS.SAGE_DARK, marginBottom: 8 },
  missionText: { fontSize: 14, color: COLORS.TEXT_PRIMARY, lineHeight: 22 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: COLORS.TEXT_PRIMARY, marginBottom: 12, marginTop: 8 },
  description: { fontSize: 14, color: COLORS.TEXT_SECONDARY, lineHeight: 22, marginBottom: 16 },
  founderCard: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: COLORS.CARD_BG, borderRadius: 16, padding: 16, marginBottom: 20, elevation: 1 },
  founderAvatar: { width: 56, height: 56, borderRadius: 28 },
  founderAvatarPlaceholder: { width: 56, height: 56, borderRadius: 28, backgroundColor: COLORS.PEACH, alignItems: 'center', justifyContent: 'center' },
  founderInitial: { fontSize: 22, fontWeight: '700', color: COLORS.CORAL_DARK },
  founderName: { fontSize: 15, fontWeight: '700', color: COLORS.TEXT_PRIMARY },
  founderTitle: { fontSize: 12, color: COLORS.TEXT_SECONDARY, marginTop: 2 },
  eventCard: { width: 280, marginRight: 12 },
  activityCard: { backgroundColor: COLORS.CARD_BG, borderRadius: 16, overflow: 'hidden', marginBottom: 14, elevation: 1 },
  activityImage: { width: '100%', height: 160 },
  activityBody: { padding: 14 },
  activityTitle: { fontSize: 15, fontWeight: '700', color: COLORS.TEXT_PRIMARY, marginBottom: 6 },
  impactMetric: { fontSize: 13, color: COLORS.SAGE_DARK, fontWeight: '600', marginBottom: 6 },
  activityDesc: { fontSize: 13, color: COLORS.TEXT_SECONDARY, lineHeight: 19 },
  contactCard: { backgroundColor: COLORS.CARD_BG, borderRadius: 16, padding: 16, marginBottom: 20, elevation: 1 },
  contactItem: { fontSize: 14, color: COLORS.TEXT_PRIMARY, marginBottom: 10, lineHeight: 20 },
  messageBtnLarge: { backgroundColor: '#F0F8F6', borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 8 },
  messageBtnLargeText: { fontSize: 15, color: COLORS.SAGE_DARK, fontWeight: '700' },
  supportBtn: { backgroundColor: COLORS.SAGE, borderRadius: 24, paddingVertical: 16, alignItems: 'center', elevation: 3 },
  supportBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  error: { padding: 24, textAlign: 'center', color: COLORS.TEXT_SECONDARY },
});

export default OrgDetailsScreen;
