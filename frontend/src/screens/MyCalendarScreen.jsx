import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Calendar } from 'react-native-calendars';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../constants/colors.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { getMyRegistrations } from '../services/userService.js';
import { scheduleEventNotification } from '../services/localPushNotificationService.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

// Map months to Ghibli style assets generated earlier
// Spring: Mar(3), Apr(4), May(5)
// Summer: Jun(6), Jul(7), Aug(8)
// Autumn: Sep(9), Oct(10), Nov(11)
// Winter: Dec(12), Jan(1), Feb(2)
const getSeasonAsset = (month) => {
  if (month >= 3 && month <= 5) return require('../../assets/ghibli_spring.png');
  if (month >= 6 && month <= 8) return require('../../assets/ghibli_summer.png');
  if (month >= 9 && month <= 11) return require('../../assets/ghibli_autumn.png');
  return require('../../assets/ghibli_winter.png');
};

const getSeasonColors = (month) => {
  if (month >= 3 && month <= 5) return { theme: '#7CA982', bg: '#F1F8F5' }; // Spring green
  if (month >= 6 && month <= 8) return { theme: '#4A8B9E', bg: '#F0F6F8' }; // Summer blue
  if (month >= 9 && month <= 11) return { theme: '#D07C60', bg: '#FAF2EE' }; // Autumn orange
  return { theme: '#6B82A8', bg: '#F2F4F8' }; // Winter slate
};

const MyCalendarScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [registrations, setRegistrations] = useState([]);
  const [markedDates, setMarkedDates] = useState({});
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth() + 1);
  const [selectedDateEvents, setSelectedDateEvents] = useState([]);

  useFocusEffect(
    useCallback(() => {
      fetchEvents();
    }, [])
  );

  const fetchEvents = async () => {
    try {
      const res = await getMyRegistrations();
      if (res.data && res.data.data) {
        const regs = res.data.data;
        setRegistrations(regs);
        
        const marks = {};
        for (const reg of regs) {
          if (!reg.event) continue;
          
          const ev = reg.event;
          const d = new Date(ev.date);
          const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
          
          marks[dateStr] = {
            customStyles: {
              container: {
                backgroundColor: getSeasonColors(new Date(ev.date).getMonth() + 1).theme,
                borderRadius: 20,
              },
              text: {
                color: '#ffffff',
                fontWeight: 'bold'
              }
            }
          };

          // Schedule local push notification
          await scheduleEventNotification(ev);
        }
        setMarkedDates(marks);
      }
    } catch (err) {
      console.log('Calendar fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDayPress = (day) => {
    const eventsOnDay = registrations.filter((reg) => {
      if (!reg.event) return false;
      const d = new Date(reg.event.date);
      const regDateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      return regDateStr === day.dateString;
    });
    setSelectedDateEvents(eventsOnDay);
  };

  if (loading) return <LoadingSpinner />;

  const seasonAsset = getSeasonAsset(currentMonth);
  const colors = getSeasonColors(currentMonth);

  return (
    <View style={[styles.root, { backgroundColor: colors.bg }]}>
      {/* Header Area */}
      <View style={styles.headerContainer}>
        <Image source={seasonAsset} style={styles.headerImage} resizeMode="cover" />
        <LinearGradient colors={['rgba(0,0,0,0.4)', 'transparent']} style={styles.headerOverlay} />
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scroll}>
        <View style={styles.calendarWrapper}>
          <Calendar
            markingType={'custom'}
            onMonthChange={(month) => setCurrentMonth(month.month)}
            onDayPress={handleDayPress}
            markedDates={markedDates}
            theme={{
              backgroundColor: '#ffffff',
              calendarBackground: '#ffffff',
              textSectionTitleColor: colors.theme,
              selectedDayBackgroundColor: colors.theme,
              selectedDayTextColor: '#ffffff',
              todayTextColor: colors.theme,
              dayTextColor: '#2d4150',
              textDisabledColor: '#d9e1e8',
              dotColor: colors.theme,
              selectedDotColor: '#ffffff',
              arrowColor: colors.theme,
              monthTextColor: colors.theme,
              indicatorColor: colors.theme,
              textDayFontFamily: 'System',
              textMonthFontFamily: 'System',
              textDayHeaderFontFamily: 'System',
              textDayFontWeight: '500',
              textMonthFontWeight: 'bold',
              textDayHeaderFontWeight: '600',
              textDayFontSize: 14,
              textMonthFontSize: 18,
              textDayHeaderFontSize: 13
            }}
            style={styles.calendar}
          />
        </View>

        {/* Selected Events */}
        <View style={styles.eventsSection}>
          <Text style={[styles.eventsTitle, { color: colors.theme }]}>Scheduled Events</Text>
          {selectedDateEvents.length === 0 ? (
            <Text style={styles.noEventsText}>No events on this day.</Text>
          ) : (
            selectedDateEvents.map((reg) => (
              <TouchableOpacity 
                key={reg._id} 
                style={styles.eventCard}
                onPress={() => navigation.navigate('EventDetails', { eventId: reg.event._id })}
              >
                <View style={[styles.eventMarker, { backgroundColor: colors.theme }]} />
                <View style={styles.eventInfo}>
                  <Text style={styles.eventTitle}>{reg.event.title}</Text>
                  <Text style={styles.eventLoc} numberOfLines={1}>
                    {typeof reg.event.location === 'object' ? reg.event.location.name : reg.event.location || 'Online'}
                  </Text>
                  <Text style={styles.eventDate}>
                    {new Date(reg.event.date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={COLORS.TEXT_LIGHT} />
              </TouchableOpacity>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  headerContainer: {
    height: 220,
    width: '100%',
    position: 'relative',
    justifyContent: 'flex-end',
    padding: 20,
    paddingTop: 60, // Account for status bar
  },
  headerImage: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  headerOverlay: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  backBtn: {
    position: 'absolute',
    top: 50,
    left: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '800',
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  scroll: {
    flex: 1,
    paddingTop: 20,
  },
  calendarWrapper: {
    marginHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#fff',
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    marginBottom: 24,
  },
  calendar: {
    padding: 10,
  },
  eventsSection: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  eventsTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
  },
  noEventsText: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    fontStyle: 'italic',
  },
  eventCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  eventMarker: {
    width: 6,
    height: '100%',
    borderRadius: 4,
    marginRight: 14,
  },
  eventInfo: {
    flex: 1,
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 4,
  },
  eventLoc: {
    fontSize: 13,
    color: COLORS.TEXT_SECONDARY,
    marginBottom: 2,
  },
  eventDate: {
    fontSize: 12,
    color: COLORS.TEXT_LIGHT,
    fontWeight: '600',
  },
});

export default MyCalendarScreen;
