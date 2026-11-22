import * as Notifications from 'expo-notifications';
import { AppState, Platform } from 'react-native';

// ---------------------------------------------------------------------------------------
// Notification ng mismong phone (banner sa itaas, tunog, at nasa notification center).
//
// LOCAL notifications ito: ang app mismo ang gumagawa kapag may nakita itong bagong
// notification mula sa backend (tinitingnan kada 15 segundo sa NotificationToast).
// Kaya dumarating lang ito habang bukas o kakalipat lang sa background ang app; hindi ito
// darating kapag matagal nang nakasara ang app (kailangan doon ng totoong push + Firebase).
// ---------------------------------------------------------------------------------------

const CHANNEL_ID = 'pestwatch';

// Ipakita ang banner kahit nakabukas ang app.
// Habang bukas ang app, ang local notification (galing sa pagtingin kada 15 segundo) ang
// ipinapakita para agad lumabas; ang push na dumating habang bukas ang app ay hindi na
// ipinapakita para walang doble. Kapag nakasara o nasa background ang app, push ang lalabas.
Notifications.setNotificationHandler({
  handleNotification: async (notification) => {
    const isLocal = notification.request.content.data?.local === true;
    const show = isLocal || AppState.currentState !== 'active';
    return {
      shouldShowBanner: show,
      shouldShowList: show,
      shouldPlaySound: show,
      shouldSetBadge: false,
    };
  },
});

let permission: Promise<boolean> | null = null;

// Humingi ng permission isang beses lang. Sa Android, kailangang gawin muna ang channel.
export function ensureNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') {
    return Promise.resolve(false);
  }
  permission ??= (async () => {
    try {
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
          name: 'PestWatch AI',
          // Totoong export ito (pumapasa sa tsc); hindi lang ito nasusundan ng lint sa `export *`
          // eslint-disable-next-line import/namespace
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#1F4E3A',
        });
      }
      const current = await Notifications.getPermissionsAsync();
      if (current.granted) {
        return true;
      }
      if (!current.canAskAgain) {
        return false;
      }
      const asked = await Notifications.requestPermissionsAsync();
      return asked.granted;
    } catch {
      return false;
    }
  })();
  return permission;
}

// Ipakita agad sa phone. false kapag walang permission (para ang in-app pop-up na lang).
export async function showPhoneNotification(
  title: string,
  body: string,
  data: Record<string, unknown> = {}
): Promise<boolean> {
  if (!(await ensureNotificationPermission())) {
    return false;
  }
  try {
    await Notifications.scheduleNotificationAsync({
      content: { title, body, data: { ...data, local: true }, sound: 'default', ...(Platform.OS === 'android' ? { color: '#1F4E3A' } : {}) },
      trigger: Platform.OS === 'android' ? { channelId: CHANNEL_ID } : null,
    });
    return true;
  } catch {
    return false;
  }
}
