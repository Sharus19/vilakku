import * as Notifications from 'expo-notifications';
import NextDay from '../widgets/NextDay';
import { alerts, widgetEntries } from './logic';

Notifications.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }) });
export const canAlert = true;
export async function askAlerts() { const r = await Notifications.requestPermissionsAsync(); return r.granted; }
export function updateWidget(m, isQuiet) { try { const e = widgetEntries(m, isQuiet); if (e.length) NextDay.updateTimeline(e); } catch (err) { console.warn('Widget not updated', err); } }
let run = 0;
export async function scheduleAlerts(m, done, isQuiet, enabled) {
  const mine = ++run;
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!enabled) return;
  for (const a of alerts(m, done, isQuiet)) {
    if (mine !== run) return;
    await Notifications.scheduleNotificationAsync({ content: { title: a.title, body: a.body, data: { id: a.id } }, trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(a.at) } });
  }
}
