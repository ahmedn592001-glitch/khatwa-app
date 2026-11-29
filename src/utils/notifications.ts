import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { QUOTES_LIBRARY } from '../data/constants';
import { NotificationIntervalHours } from '../types';

export async function syncNotifications(
  enabled: boolean,
  intervalHours: NotificationIntervalHours
): Promise<{ ok: boolean; message: string }> {
  if (!Capacitor.isNativePlatform()) {
    return {
      ok: true,
      message: enabled
        ? `تم حفظ إعداد الإشعارات (كل ${intervalHours} ساعات). ستعمل تلقائياً على تطبيق الأندرويد.`
        : 'تم إيقاف الإشعارات.'
    };
  }

  try {
    const pending = await LocalNotifications.getPending();
    if (pending.notifications.length > 0) {
      await LocalNotifications.cancel({ notifications: pending.notifications });
    }

    if (!enabled || intervalHours === 0) {
      return { ok: true, message: 'تم إيقاف الإشعارات بنجاح.' };
    }

    let perm = await LocalNotifications.checkPermissions();
    if (perm.display !== 'granted') {
      perm = await LocalNotifications.requestPermissions();
    }

    if (perm.display !== 'granted') {
      return {
        ok: false,
        message: 'يرجى السماح بصلاحية الإشعارات من إعدادات الهاتف.'
      };
    }

    // Schedule next 24 notifications with varied quotes from the offline library
    const notifications = [];
    const now = Date.now();
    const count = 24;

    for (let i = 1; i <= count; i++) {
      const quote = QUOTES_LIBRARY[(i - 1) % QUOTES_LIBRARY.length];
      const scheduleAt = new Date(now + i * intervalHours * 60 * 60 * 1000);
      notifications.push({
        id: 1000 + i,
        title: 'خطوة — تذكير وتحفيز 💙',
        body: quote.text,
        schedule: { at: scheduleAt }
      });
    }

    await LocalNotifications.schedule({ notifications });
    return {
      ok: true,
      message: `تم جدولة الإشعارات كل ${intervalHours} ساعات بنجاح.`
    };
  } catch (err) {
    console.error('Notification error:', err);
    return {
      ok: false,
      message: 'حدث خطأ أثناء ضبط الإشعارات.'
    };
  }
}

export async function sendTestNotification(): Promise<string> {
  const randomQuote =
    QUOTES_LIBRARY[Math.floor(Math.random() * QUOTES_LIBRARY.length)];

  if (!Capacitor.isNativePlatform()) {
    return `معاينة إشعار: "${randomQuote.text}"`;
  }

  try {
    let perm = await LocalNotifications.checkPermissions();
    if (perm.display !== 'granted') {
      perm = await LocalNotifications.requestPermissions();
    }
    if (perm.display !== 'granted') {
      return 'يرجى تفعيل صلاحية الإشعارات أولاً.';
    }

    await LocalNotifications.schedule({
      notifications: [
        {
          id: 9999,
          title: 'خطوة — إشعار تجريبي 💙',
          body: randomQuote.text,
          schedule: { at: new Date(Date.now() + 3000) }
        }
      ]
    });
    return 'سيصلك إشعار تجريبي خلال 3 ثوانٍ!';
  } catch {
    return 'تعذر إرسال الإشعار التجريبي.';
  }
}
