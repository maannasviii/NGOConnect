import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Configure how notifications behave when the app is in the foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export const requestNotificationPermissions = async () => {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
    });
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  
  return finalStatus === 'granted';
};

export const scheduleEventNotification = async (event) => {
  try {
    const hasPermission = await requestNotificationPermissions();
    if (!hasPermission) return;

    const eventDate = new Date(event.date);
    
    // Schedule notification for the day before at 6:00 PM
    const notificationDate = new Date(eventDate);
    notificationDate.setDate(notificationDate.getDate() - 1);
    notificationDate.setHours(18, 0, 0, 0);

    // If the event is less than a day away and it's past 6 PM, schedule it 1 hr before
    if (notificationDate < new Date()) {
      notificationDate.setTime(eventDate.getTime() - 60 * 60 * 1000);
      // If even 1 hour before is in the past, don't schedule
      if (notificationDate < new Date()) {
        return;
      }
    }

    // Generate a safe string ID so we don't accidentally schedule identical ones
    const triggerId = `${event._id}-reminder`;

    await Notifications.scheduleNotificationAsync({
      identifier: triggerId,
      content: {
        title: 'Upcoming Event! 🌿',
        body: `Reminder: You have an event "${event.title}" coming up soon!`,
        data: { eventId: event._id },
      },
      trigger: { 
        date: notificationDate,
        channelId: 'default'
      },
    });
  } catch (error) {
    console.log('Failed to schedule notification:', error?.message || error);
  }
};

export const cancelAllNotifications = async () => {
  await Notifications.cancelAllScheduledNotificationsAsync();
};
