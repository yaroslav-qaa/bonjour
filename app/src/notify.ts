import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { reminderPlan, type Days } from './logic';

// Reminders are local notifications scheduled on the phone itself: no server and no push keys.
const CHANNEL = 'daily';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export async function askPermission(): Promise<boolean> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: 'Напоминания',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

/** Replace all scheduled reminders with a fresh plan for the next two weeks. */
export async function reschedule(on: boolean, times: string[], days: Days, goal: number): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!on) return;
  const perm = await Notifications.getPermissionsAsync();
  if (!perm.granted) return;
  for (const r of reminderPlan(new Date(), times, days, goal)) {
    await Notifications.scheduleNotificationAsync({
      content: { title: r.title, body: r.body },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: r.at, channelId: CHANNEL },
    });
  }
}
