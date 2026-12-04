import React from 'react';
import PlanLockedScreen from '../screens/subscription/PlanLockedScreen';
import { fetchSubscription } from './sampleApi';
import { daysLeft, daysLeftText, stateOf } from './subscription';

/** Shows the app while the plan runs, and the lock screen once it has ended. */
export default function PlanGate({ children }: { children: React.ReactNode }) {
  const subscription = fetchSubscription(new Date());
  const days = daysLeft(subscription, new Date());
  if (stateOf(days) === 'expired') {
    return (
      <PlanLockedScreen
        plan={subscription.plan}
        endedText={daysLeftText(days)}
      />
    );
  }
  return <>{children}</>;
}
