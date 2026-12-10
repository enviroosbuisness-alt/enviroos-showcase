import type { IconName } from '../../components/ui';

type Condition = { icon: IconName; en: string; hi: string };

export function weatherCondition(code: number | null): Condition {
  if (code === 0 || code === 1) return { icon: 'light_mode', en: 'Mostly clear', hi: 'आसमान साफ़' };
  if (code === 2) return { icon: 'partly_cloudy_day', en: 'Partly cloudy', hi: 'हल्के बादल' };
  if (code === 3) return { icon: 'cloud', en: 'Overcast', hi: 'घने बादल' };
  if (code === 45 || code === 48) return { icon: 'cloud_fog', en: 'Fog', hi: 'कोहरा' };
  if (code !== null && code >= 51 && code <= 57) return { icon: 'cloud_rain', en: 'Drizzle', hi: 'बूंदाबांदी' };
  if (code !== null && code >= 61 && code <= 67) return { icon: 'cloud_rain', en: 'Rain', hi: 'बारिश' };
  if (code !== null && ((code >= 71 && code <= 77) || code === 85 || code === 86)) return { icon: 'cloud_snow', en: 'Snow', hi: 'बर्फ़बारी' };
  if (code !== null && code >= 80 && code <= 82) return { icon: 'cloud_rain', en: 'Showers', hi: 'बारिश की बौछारें' };
  if (code !== null && code >= 95 && code <= 99) return { icon: 'cloud_lightning', en: 'Thunderstorms', hi: 'गरज के साथ बारिश' };
  return { icon: 'cloud', en: 'Condition unavailable', hi: 'मौसम की स्थिति उपलब्ध नहीं' };
}
