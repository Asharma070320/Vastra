import {
  daysLeft,
  daysLeftText,
  EXPIRY_WARNING_DAYS,
  stateOf,
  usageOf,
} from '../src/subscription/subscription';
import type { Subscription } from '../src/subscription/subscription';
import { fetchSubscription } from '../src/subscription/sampleApi';

const sub = (renewsOn: string): Subscription => ({
  plan: 'Business',
  startedOn: '2026-01-01',
  renewsOn,
  limits: { employees: 10, branches: 2 },
});
const today = new Date(2026, 11, 4);

describe('subscription', () => {
  it('counts whole days to the end date', () => {
    expect(daysLeft(sub('2026-12-04'), today)).toBe(0);
    expect(daysLeft(sub('2026-12-05'), today)).toBe(1);
    expect(daysLeft(sub('2027-01-03'), today)).toBe(30);
    expect(daysLeft(sub('2026-12-01'), today)).toBe(-3);
  });

  it('is not thrown off by a daylight-saving change', () => {
    expect(daysLeft(sub('2026-04-02'), new Date(2026, 2, 28))).toBe(5);
  });

  it('is active, expiring or expired', () => {
    expect(stateOf(EXPIRY_WARNING_DAYS + 1)).toBe('active');
    expect(stateOf(EXPIRY_WARNING_DAYS)).toBe('expiring');
    expect(stateOf(0)).toBe('expiring');
    expect(stateOf(-1)).toBe('expired');
  });

  it('words the days left', () => {
    expect(daysLeftText(47)).toBe('47 days left');
    expect(daysLeftText(1)).toBe('1 day left');
    expect(daysLeftText(0)).toBe('Ends today');
    expect(daysLeftText(-1)).toBe('Ended 1 day ago');
    expect(daysLeftText(-3)).toBe('Ended 3 days ago');
  });

  it('measures usage against a limit', () => {
    expect(usageOf(5, 10)).toEqual({
      used: 5,
      limit: 10,
      percent: 50,
      over: false,
    });
    expect(usageOf(10, 10).over).toBe(false);
    expect(usageOf(12, 10)).toMatchObject({ percent: 100, over: true });
    expect(usageOf(0, 0)).toMatchObject({ percent: 100, over: false });
  });

  it('gives a sample plan that is currently active', () => {
    const sample = fetchSubscription(today);
    expect(stateOf(daysLeft(sample, today))).toBe('active');
    expect(daysLeft(sample, today)).toBe(47);
  });
});
