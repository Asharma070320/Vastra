import React, { useCallback, useMemo } from 'react';
import { useStoredList } from '../hooks/useStoredList';
import { createRequiredContext } from '../utils/createRequiredContext';
import { newId } from '../utils/id';
import type {
  Customer,
  NewCustomer,
  NewOrder,
  Order,
  OrderAction,
} from './types';
import { applyAction, applyFulfilment, nextOrderNumber } from './workflow';

const CUSTOMERS_KEY = 'vastra.customers.v1';
const ORDERS_KEY = 'vastra.orders.v1';

type OrdersState = {
  ready: boolean;
  customers: Customer[];
  orders: Order[];
  addCustomer: (customer: NewCustomer) => Promise<Customer>;
  updateCustomer: (id: string, changes: NewCustomer) => Promise<void>;
  createOrder: (order: NewOrder) => Promise<Order>;
  runAction: (orderId: string, action: OrderAction) => Promise<void>;
  setFulfilment: (
    orderId: string,
    status: 'partial' | 'fulfilled',
  ) => Promise<void>;
};

const [OrdersContextProvider, useOrders] =
  createRequiredContext<OrdersState>('Orders');

export { useOrders };

export function OrdersProvider({ children }: { children: React.ReactNode }) {
  const customerList = useStoredList<Customer>(CUSTOMERS_KEY);
  const orderList = useStoredList<Order>(ORDERS_KEY);
  const updateCustomers = customerList.update;
  const updateOrders = orderList.update;

  const addCustomer = useCallback(
    async (input: NewCustomer) => {
      const customer: Customer = {
        ...input,
        name: input.name.trim(),
        id: newId('c'),
        createdAt: Date.now(),
      };
      await updateCustomers(current => [customer, ...current]);
      return customer;
    },
    [updateCustomers],
  );

  const updateCustomer = useCallback(
    (id: string, changes: NewCustomer) =>
      updateCustomers(current =>
        current.map(c =>
          c.id === id ? { ...c, ...changes, name: changes.name.trim() } : c,
        ),
      ),
    [updateCustomers],
  );

  const createOrder = useCallback(
    async (input: NewOrder) => {
      const now = Date.now();
      let created!: Order;
      await updateOrders(current => {
        created = {
          ...input,
          id: newId('o'),
          number: nextOrderNumber(current),
          status: 'pending',
          timeline: [{ status: 'pending', at: now }],
          createdAt: now,
        };
        return [created, ...current];
      });
      return created;
    },
    [updateOrders],
  );

  const runAction = useCallback(
    (orderId: string, action: OrderAction) => {
      const now = Date.now();
      return updateOrders(current =>
        current.map(order =>
          order.id === orderId ? applyAction(order, action, now) : order,
        ),
      );
    },
    [updateOrders],
  );

  const setFulfilment = useCallback(
    (orderId: string, status: 'partial' | 'fulfilled') => {
      const now = Date.now();
      return updateOrders(current =>
        current.map(order =>
          order.id === orderId ? applyFulfilment(order, status, now) : order,
        ),
      );
    },
    [updateOrders],
  );

  const value = useMemo(
    () => ({
      ready: customerList.ready && orderList.ready,
      customers: customerList.items,
      orders: orderList.items,
      addCustomer,
      updateCustomer,
      createOrder,
      runAction,
      setFulfilment,
    }),
    [
      customerList.ready,
      customerList.items,
      orderList.ready,
      orderList.items,
      addCustomer,
      updateCustomer,
      createOrder,
      runAction,
      setFulfilment,
    ],
  );

  return (
    <OrdersContextProvider value={value}>{children}</OrdersContextProvider>
  );
}
