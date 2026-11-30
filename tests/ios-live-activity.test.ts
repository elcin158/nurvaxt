import { AppState } from 'react-native';
import Widgets from '../modules/nurvaxt-widgets/src';
import { readDays } from '../src/database/repository';
import { trackLivePrayer } from '../src/features/widgets/liveActivity';
import { prayerDaySchema, type PrayerDay } from '../src/types/data';
import { atTime } from '../src/utils/time';
import dataset from '../data/verified/2026.json';

jest.mock('../modules/nurvaxt-widgets/src', () => ({
  __esModule: true,
  default: {
    supportsLiveActivities: true,
    liveActivitiesAllowed: jest.fn(),
    setLivePrayer: jest.fn(async () => {}),
  },
}));
jest.mock('../src/database/repository', () => ({ readDays: jest.fn() }));

const day = prayerDaySchema.parse(dataset.records.find((row) => row.locationId === 'qmi-1'));
const fajr = atTime(day.date, day.fajr!);
const previousState = AppState.currentState;
let stop: (() => void) | undefined;
beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers().setSystemTime(fajr - 1_000);
  AppState.currentState = 'active';
  jest.mocked(Widgets!.liveActivitiesAllowed).mockReturnValue(true);
  jest.mocked(readDays).mockResolvedValue([day]);
});
afterEach(() => {
  stop?.();
  AppState.currentState = previousState;
  jest.useRealTimers();
});

test('updates the same live countdown at the prayer boundary with the verified sunrise deadline', async () => {
  stop = trackLivePrayer(day.locationId, '24', true);
  await jest.advanceTimersByTimeAsync(0);
  expect(Widgets!.setLivePrayer).toHaveBeenLastCalledWith({
    location: 'Bakı',
    title: 'Sübh',
    clock: day.fajr,
    timestamp: fajr,
  });
  await jest.advanceTimersByTimeAsync(1_101);
  expect(Widgets!.setLivePrayer).toHaveBeenLastCalledWith({
    location: 'Bakı',
    title: 'Sübhün son vaxtı',
    clock: day.sunrise,
    timestamp: atTime(day.date, day.sunrise!),
  });
});

test.each([
  [true, false],
  [false, true],
])('stops when app or system setting is off', async (enabled, allowed) => {
  jest.mocked(Widgets!.liveActivitiesAllowed).mockReturnValue(allowed!);
  stop = trackLivePrayer(day.locationId, '24', enabled!);
  await jest.advanceTimersByTimeAsync(0);
  expect(readDays).not.toHaveBeenCalled();
  expect(Widgets!.setLivePrayer).toHaveBeenCalledWith(null);
});

test('an old city result cannot revive the activity after the switch is turned off', async () => {
  let finish!: (days: PrayerDay[]) => void;
  jest.mocked(readDays).mockImplementationOnce(() => new Promise((res) => (finish = res)));
  const old = trackLivePrayer(day.locationId, '24', true);
  old?.();
  stop = trackLivePrayer(day.locationId, '24', false);
  finish([day]);
  await jest.advanceTimersByTimeAsync(0);
  expect(Widgets!.setLivePrayer).toHaveBeenCalledTimes(1);
  expect(Widgets!.setLivePrayer).toHaveBeenCalledWith(null);
});
