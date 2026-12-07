import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

let configured = false;

async function configure() {
  if (configured || Platform.OS === 'web') return;
  configured = true;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
  if (Platform.OS !== 'android') return;
  try {
    await Notifications.setNotificationChannelAsync('alerts', {
      name: 'Alertes de prix',
      importance: Notifications.AndroidImportance.DEFAULT,
      sound: 'default',
      vibrationPattern: [0, 250],
    });
  } catch {
    // Expo Go crée souvent le canal, puis plante en renvoyant sa description.
  }
}

export async function notifyAlertSaved(title: string, body: string) {
  if (Platform.OS === 'web') return false;
  try {
    await configure();
    const current = await Notifications.getPermissionsAsync();
    let granted = current.granted;
    if (!granted) {
      const asked = await Notifications.requestPermissionsAsync();
      granted = asked.granted;
    }
    if (!granted) return false;
    await Notifications.scheduleNotificationAsync({
      content: { title, body, channelId: 'alerts' },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 1,
        repeats: false,
      },
    });
    return true;
  } catch {
    return false;
  }
}
