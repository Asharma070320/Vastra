import React, { useCallback, useMemo } from 'react';
import { useStoredList } from '../hooks/useStoredList';
import { useInventory } from '../inventory/store';
import { WAREHOUSES } from '../inventory/warehouses';
import { useOrders } from '../orders/store';
import { createRequiredContext } from '../utils/createRequiredContext';
import { newId } from '../utils/id';
import { fulfilmentOf, nextPackageNumber } from './packing';
import type { NewDelivery, NewDispatch, NewPackage, Package } from './types';

const PACKAGES_KEY = 'vastra.packages.v1';

type PackingState = {
  ready: boolean;
  packages: Package[];
  createPackage: (input: NewPackage) => Promise<Package>;
  dispatchPackage: (packageId: string, input: NewDispatch) => Promise<void>;
  confirmDelivery: (packageId: string, input: NewDelivery) => Promise<void>;
};

const [PackingContextProvider, usePacking] =
  createRequiredContext<PackingState>('Packing');

export { usePacking };

export function PackingProvider({ children }: { children: React.ReactNode }) {
  const { record: recordStock } = useInventory();
  const { orders, setFulfilment } = useOrders();
  const packageList = useStoredList<Package>(PACKAGES_KEY);
  const updatePackages = packageList.update;
  const packages = packageList.items;

  const createPackage = useCallback(
    async (input: NewPackage) => {
      let created!: Package;
      await updatePackages(current => {
        created = {
          ...input,
          id: newId('pk'),
          number: nextPackageNumber(current),
          status: 'packed',
          createdAt: Date.now(),
        };
        return [created, ...current];
      });
      return created;
    },
    [updatePackages],
  );

  const dispatchPackage = useCallback(
    async (packageId: string, input: NewDispatch) => {
      const pkg = packages.find(p => p.id === packageId);
      if (!pkg || pkg.status !== 'packed') {
        return;
      }
      // Stock leaves only now, when the dispatch is confirmed.
      for (const item of pkg.items) {
        await recordStock({
          kind: 'outward',
          designId: item.designId,
          warehouseId: WAREHOUSES[0].id,
          bucket: 'available',
          qty: item.qty,
          note: `Dispatch ${pkg.number}`,
        });
      }
      const sent: Package = {
        ...pkg,
        status: 'dispatched',
        dispatch: { ...input, at: Date.now() },
      };
      await updatePackages(current =>
        current.map(p => (p.id === packageId ? sent : p)),
      );
      const order = orders.find(o => o.id === pkg.orderId);
      const status =
        order &&
        fulfilmentOf(
          order,
          packages.map(p => (p.id === packageId ? sent : p)),
        );
      if (status) {
        await setFulfilment(pkg.orderId, status);
      }
    },
    [packages, orders, recordStock, updatePackages, setFulfilment],
  );

  const confirmDelivery = useCallback(
    (packageId: string, input: NewDelivery) =>
      updatePackages(current =>
        current.map(p =>
          p.id === packageId && p.status === 'dispatched'
            ? {
                ...p,
                status: 'delivered',
                delivery: { ...input, at: Date.now() },
              }
            : p,
        ),
      ),
    [updatePackages],
  );

  const value = useMemo(
    () => ({
      ready: packageList.ready,
      packages,
      createPackage,
      dispatchPackage,
      confirmDelivery,
    }),
    [
      packageList.ready,
      packages,
      createPackage,
      dispatchPackage,
      confirmDelivery,
    ],
  );

  return (
    <PackingContextProvider value={value}>{children}</PackingContextProvider>
  );
}
