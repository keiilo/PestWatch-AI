import { translate } from '@/i18n/LanguageContext';

export function pestLabel(name?: string | null): string {
  if (!name) {
    return translate('common.unknown');
  }
  const key = `pest.${name}`;
  const text = translate(key);
  return text === key ? name.replace(/_/g, ' ') : text;
}

export function partLabel(part?: string | null): string {
  if (!part) {
    return translate('part.default');
  }
  const key = `part.${part}`;
  const text = translate(key);
  return text === key ? translate('part.default') : text;
}

export function typeLabel(type?: string | null): string {
  if (!type) {
    return '';
  }
  const key = `type.${type}`;
  const text = translate(key);
  return text === key ? type : text;
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) {
    return '';
  }
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatTime(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) {
    return '';
  }
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

// "Today, 8:42 AM", "Yesterday, 4:15 PM", o "25 Oct 2026, 9:24 AM"
export function formatRelative(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) {
    return '';
  }

  const startOfDay = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diffDays = Math.round((startOfDay(new Date()) - startOfDay(d)) / 86400000);
  const time = formatTime(iso);

  if (diffDays === 0) {
    return translate('date.today', { time });
  }
  if (diffDays === 1) {
    return translate('date.yesterday', { time });
  }
  return `${formatDate(iso)}, ${time}`;
}

export function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) {
    return translate('home.morning');
  }
  if (hour < 18) {
    return translate('home.afternoon');
  }
  return translate('home.evening');
}

export function firstName(full?: string | null): string {
  if (!full) {
    return 'Farmer';
  }
  return full.trim().split(/\s+/)[0] || 'Farmer';
}