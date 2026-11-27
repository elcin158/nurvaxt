import { AppState } from 'react-native';
import Widgets, { type LivePrayer } from '../../../modules/nurvaxt-widgets/src';
import { LABELS } from '../../constants/prayers';
import { readDays } from '../../database/repository';
import { atTime, formatTime, shiftDate, todayISO } from '../../utils/time';
import { locationName } from '../locations/locations';
import { nextPrayerCountdown } from '../prayer-times/domain';

// An older in-flight native update must finish before a new city or a stop takes effect.
let nativeQueue = Promise.resolve();

export function trackLivePrayer(locationId: string, format: '12' | '24', enabled: boolean) {
  if (!Widgets?.supportsLiveActivities) return;
  const widgets = Widgets;
  let generation = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;

  function publish(prayer: LivePrayer | null, revision: number) {
    const apply = async () => {
      if (revision === generation) await widgets.setLivePrayer(prayer);
    };
    nativeQueue = nativeQueue.then(apply, apply);
    return nativeQueue;
  }

  async function refresh() {
    clearTimeout(timer);
    const revision = ++generation;
    if (AppState.currentState !== 'active') return;
    try {
      if (!enabled || !widgets.liveActivitiesAllowed()) {
        await publish(null, revision);
        return;
      }
      const today = todayISO();
      const days = await readDays(locationId, shiftDate(today, -1), shiftDate(today, 1));
      if (revision !== generation) return;
      const event = nextPrayerCountdown(days, Date.now());
      const prayer = event && {
        location: locationName(locationId),
        title: event.phase === 'end' ? 'Sübhün son vaxtı' : LABELS[event.field],
        clock: formatTime(event.time, format),
        timestamp: event.timestamp,
      };
      await publish(prayer, revision);
      if (revision === generation) {
        const midnight = atTime(shiftDate(today, 1), '00:00');
        const boundary = Math.min(prayer?.timestamp ?? midnight, midnight);
        timer = setTimeout(refresh, Math.max(1, boundary - Date.now() + 100));
      }
    } catch {
      if (revision === generation) timer = setTimeout(refresh, 60_000);
    }
  }

  const subscription = AppState.addEventListener('change', () => void refresh());
  void refresh();
  return () => {
    generation++;
    clearTimeout(timer);
    subscription.remove();
  };
}
