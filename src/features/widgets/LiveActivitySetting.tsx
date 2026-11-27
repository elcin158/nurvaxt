import { useEffect, useState } from 'react';
import { AppState, Linking } from 'react-native';
import Widgets from '../../../modules/nurvaxt-widgets/src';
import { SettingsRow, Toggle } from '../settings/SettingsRow';
import { usePreferences } from '../../store/preferences';

export function LiveActivitySetting() {
  const enabled = usePreferences((s) => s.reminders.ongoingCountdown);
  const [allowed, setAllowed] = useState(() => Widgets?.liveActivitiesAllowed() ?? false);
  useEffect(() => {
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'active') setAllowed(Widgets?.liveActivitiesAllowed() ?? false);
    });
    return () => listener.remove();
  }, []);
  if (!Widgets?.supportsLiveActivities) return null;
  return (
    <SettingsRow
      title="Canlı geri sayım"
      subtitle={
        allowed
          ? 'Kilid ekranında və dəstəklənən iPhone-larda Dynamic Island-da namaza qalan vaxt'
          : 'iPhone ayarlarında NurVaxt üçün Live Activities seçimini aktivləşdirin.'
      }
      onPress={allowed ? undefined : () => void Linking.openSettings()}
    >
      {allowed ? (
        <Toggle
          label="Canlı geri sayım"
          value={enabled}
          onChange={(ongoingCountdown) => {
            const prefs = usePreferences.getState();
            prefs.set({ reminders: { ...prefs.reminders, ongoingCountdown } });
          }}
        />
      ) : undefined}
    </SettingsRow>
  );
}
