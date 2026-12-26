import { Waves, Crown, Zap, Flame } from 'lucide-react';

export const formatTime = (seconds) => {
  if (!seconds && seconds !== 0) return '-';
  const mins = Math.floor(seconds / 60);
  const secs = (seconds % 60).toFixed(2).padStart(5, '0');
  return `${mins}:${secs}`;
};

export const formatMeter = (num) => new Intl.NumberFormat('id-ID').format(num) + ' m';

export const PERIODIK_EVENTS = [
  '150 FR',
  '150 MS',
  '100 Pull FR',
  '100 Pull MS',
  '100 Kick FR',
  '100 Kick MS'
];

export const MINGGUAN_EVENTS = ['100 m FR', '100 m MS'];

export const getPerformanceStatus = (pct) => {
  if (pct >= 95) {
    return {
      label: 'Excellent',
      color: '#059669',
      badge: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      borderTop: 'border-t-emerald-500'
    };
  }
  if (pct >= 80) {
    return {
      label: 'Very Good',
      color: '#DB2777',
      badge: 'bg-pink-100 text-pink-800 border-pink-300',
      borderTop: 'border-t-pink-500'
    };
  }
  if (pct >= 60) {
    return {
      label: 'Fair',
      color: '#D97706',
      badge: 'bg-amber-100 text-amber-800 border-amber-300',
      borderTop: 'border-t-amber-500'
    };
  }
  return {
    label: 'Bad',
    color: '#DC2626',
    badge: 'bg-rose-100 text-rose-800 border-rose-300',
    borderTop: 'border-t-rose-500'
  };
};

export const EVENT_THEME = {
  '150 FR': { bgIcon: 'bg-sky-100 text-sky-600 border-sky-200', badge: 'bg-sky-50 text-sky-700 border-sky-200', text: 'text-sky-700', wm: Waves },
  '150 MS': { bgIcon: 'bg-violet-100 text-violet-600 border-violet-200', badge: 'bg-violet-50 text-violet-700 border-violet-200', text: 'text-violet-700', wm: Crown },
  '100 m FR': { bgIcon: 'bg-emerald-100 text-emerald-600 border-emerald-200', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200', text: 'text-emerald-700', wm: Zap },
  '100 m MS': { bgIcon: 'bg-amber-100 text-amber-600 border-amber-200', badge: 'bg-amber-50 text-amber-700 border-amber-200', text: 'text-amber-700', wm: Flame }
};