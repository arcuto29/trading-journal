import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

export async function requestNotificationPermissions(): Promise<boolean> {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  
  if (finalStatus !== 'granted') {
    return false;
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Trading Journal',
      importance: Notifications.AndroidImportance.DEFAULT,
      vibrationPattern: [0, 250, 250, 250],
    });
  }

  return true;
}

export async function schedulePreMarketReminder(hour: number = 9, minute: number = 15): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync('pre-market-reminder').catch(() => {});
  
  await Notifications.scheduleNotificationAsync({
    identifier: 'pre-market-reminder',
    content: {
      title: 'Ready to Trade? 📊',
      body: 'Market opens in 15 minutes. Complete your pre-session check-in.',
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
  });
}

export async function schedulePostSessionReminder(hour: number = 16, minute: number = 30): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync('post-session-reminder').catch(() => {});
  
  await Notifications.scheduleNotificationAsync({
    identifier: 'post-session-reminder',
    content: {
      title: 'Session Over 📝',
      body: 'How did trading go? Log your session in 30 seconds.',
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
  });
}

export async function scheduleWeeklyReview(): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync('weekly-review').catch(() => {});
  
  await Notifications.scheduleNotificationAsync({
    identifier: 'weekly-review',
    content: {
      title: 'Weekly Review Ready 📈',
      body: 'Your weekly trading review is ready. See how you did!',
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
      weekday: 1, // Sunday
      hour: 18,
      minute: 0,
    },
  });
}

export async function cancelAllNotifications(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});
