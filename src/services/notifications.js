import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { api, daysLeft } from './api';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export async function registerForPushNotifications() {
  if (!Device.isDevice) return null;
  const { status: existing } = await Notifications.getPermissionsAsync();
  let finalStatus = existing;
  if (existing !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== 'granted') return null;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('expiry-alerts', {
      name: 'Expiry Alerts',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#c0392b',
      sound: true,
    });
  }
  return true;
}

export async function scheduleDailyCheck() {
  await Notifications.cancelAllScheduledNotificationsAsync();
  await Notifications.scheduleNotificationAsync({
    content: {
      title: '📦 رامر زونا — Daily Check',
      body: 'Checking your product expiry dates...',
      data: { type: 'daily_check' },
    },
    trigger: { hour: 9, minute: 0, repeats: true },
  });
}

export async function sendExpiryAlert(products) {
  if (!products.length) return;
  const critical = products.filter(p => {
    const d = daysLeft(p.expiry_date);
    return d >= 0 && d <= 7;
  });
  const title = critical.length > 0
    ? `🔴 ${critical.length} product(s) expiring in 7 days!`
    : `⚠️ ${products.length} product(s) expiring soon`;
  const body = products.slice(0, 3).map(p => `• ${p.product_name} (${daysLeft(p.expiry_date)}d)`).join('\n');
  await Notifications.scheduleNotificationAsync({
    content: { title, body, data: { type: 'expiry_alert' }, badge: critical.length },
    trigger: null,
  });
}

export async function checkAndNotify() {
  try {
    const res = await api.getExpiring(90);
    const products = res.data || [];
    if (products.length > 0) await sendExpiryAlert(products);
  } catch (e) {
    console.warn('Notification check failed:', e.message);
  }
}
