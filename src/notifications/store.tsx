import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useCatalog } from '../catalog/store';
import { useInventory } from '../inventory/store';
import { useInvoices } from '../invoices/store';
import { useOrders } from '../orders/store';
import { usePacking } from '../packing/store';
import { useProduction } from '../production/store';
import { useSettled } from '../returns/useSettled';
import { usePurchases } from '../purchase/store';
import { fetchSubscription } from '../subscription/sampleApi';
import { createRequiredContext } from '../utils/createRequiredContext';
import { readJson, writeJson } from '../utils/storage';
import {
  buildNotifications,
  DEFAULT_PREFS,
  normalizePrefs,
  normalizeRead,
  sortNotifications,
  trimRead,
  unreadCount,
  visibleNotifications,
} from './notifications';
import type {
  AppNotification,
  NotificationCategory,
  NotificationPrefs,
} from './types';

const READ_KEY = 'vastra.notifications.read.v1';
const PREFS_KEY = 'vastra.notifications.prefs.v1';

type NotificationsState = {
  ready: boolean;
  /** Switched-on categories only, in display order. */
  items: AppNotification[];
  unread: number;
  isRead: (id: string) => boolean;
  markRead: (id: string) => void;
  markAllRead: () => void;
  prefs: NotificationPrefs;
  setPref: (category: NotificationCategory, on: boolean) => void;
};

const [NotificationsContextProvider, useNotifications] =
  createRequiredContext<NotificationsState>('Notifications');

export { useNotifications };

/**
 * Works out the in-app alerts from the other stores and remembers which have
 * been read. Must sit inside all the providers it reads from.
 */
export function NotificationsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { orders } = useOrders();
  const { purchases } = usePurchases();
  const { entries, counts } = useInventory();
  const { designs } = useCatalog();
  const { invoices } = useInvoices();
  const payments = useSettled();
  const { jobs } = useProduction();
  const { packages } = usePacking();

  const [ready, setReady] = useState(false);
  const [readIds, setReadIds] = useState<string[]>([]);
  const [prefs, setPrefs] = useState<NotificationPrefs>(DEFAULT_PREFS);
  const readRef = useRef<string[]>([]);
  const prefsRef = useRef<NotificationPrefs>(DEFAULT_PREFS);

  useEffect(() => {
    let active = true;
    Promise.all([
      readJson<unknown>(READ_KEY, []),
      readJson<unknown>(PREFS_KEY, null),
    ]).then(([savedRead, savedPrefs]) => {
      if (!active) {
        return;
      }
      readRef.current = normalizeRead(savedRead);
      prefsRef.current = normalizePrefs(savedPrefs);
      setReadIds(readRef.current);
      setPrefs(prefsRef.current);
      setReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const all = useMemo(() => {
    const now = new Date();
    return buildNotifications(
      {
        orders,
        purchases,
        counts,
        entries,
        designs,
        invoices,
        payments,
        jobs,
        packages,
        subscription: fetchSubscription(now),
      },
      now,
    );
  }, [
    orders,
    purchases,
    counts,
    entries,
    designs,
    invoices,
    payments,
    jobs,
    packages,
  ]);

  const readSet = useMemo(() => new Set(readIds), [readIds]);

  const items = useMemo(
    () =>
      ready ? sortNotifications(visibleNotifications(all, prefs), readSet) : [],
    [ready, all, prefs, readSet],
  );

  const remember = useCallback((ids: string[]) => {
    const fresh = ids.filter(id => !readRef.current.includes(id));
    if (fresh.length === 0) {
      return;
    }
    readRef.current = trimRead([...readRef.current, ...fresh]);
    setReadIds(readRef.current);
    writeJson(READ_KEY, readRef.current).catch(() => {});
  }, []);

  const markRead = useCallback((id: string) => remember([id]), [remember]);
  const markAllRead = useCallback(
    () => remember(items.map(item => item.id)),
    [remember, items],
  );

  const setPref = useCallback((category: NotificationCategory, on: boolean) => {
    prefsRef.current = { ...prefsRef.current, [category]: on };
    setPrefs(prefsRef.current);
    writeJson(PREFS_KEY, prefsRef.current).catch(() => {});
  }, []);

  const value = useMemo(
    () => ({
      ready,
      items,
      unread: unreadCount(items, readSet),
      isRead: (id: string) => readSet.has(id),
      markRead,
      markAllRead,
      prefs,
      setPref,
    }),
    [ready, items, readSet, markRead, markAllRead, prefs, setPref],
  );

  return (
    <NotificationsContextProvider value={value}>
      {children}
    </NotificationsContextProvider>
  );
}
