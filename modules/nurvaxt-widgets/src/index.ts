import { requireOptionalNativeModule } from 'expo-modules-core';

export type LivePrayer = {
  location: string;
  title: string;
  clock: string;
  timestamp: number;
};

export default requireOptionalNativeModule<{
  supportsLiveActivities: boolean;
  liveActivitiesAllowed(): boolean;
  replaceWidgetPlan(json: string): Promise<void>;
  setLivePrayer(prayer: LivePrayer | null): Promise<void>;
}>('NurvaxtWidgets');
