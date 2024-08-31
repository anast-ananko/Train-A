import {
  signalStore,
  withMethods,
  withState,
  patchState,
  withHooks,
} from '@ngrx/signals';
import { inject } from '@angular/core';
import { UserWithOrders } from '../shared/models/order.model';
import { Status, StoreState, UserData } from './store-types';
import { StorageService } from '../core/services/storage.service';
import { Carriage } from '../shared/models/carriage';

const storageKeys = {
  token: 'token-7a52ea2e',
};

const initialState: StoreState = {
  userData: {},
  token: undefined,
  carriages: [],
  usersWithOrders: [],
};

export const Store = signalStore(
  withState(initialState),
  withMethods((store, storage = inject(StorageService)) => ({
    updateToken(token?: string): void {
      if (token) {
        storage.saveData(storageKeys.token, token);
      } else {
        storage.removeData(storageKeys.token);
      }
      patchState(store, (state) => ({
        ...state,
        token,
      }));
    },
    updateUserData(userData?: UserData): void {
      patchState(store, (state) => ({
        ...state,
        userData: userData || {},
      }));
    },
    updateCarriages(carriages: Carriage[]): void {
      patchState(store, (state) => ({
        ...state,
        carriages,
      }));
    },
    updateUsersWithOrders(transformedOrders: UserWithOrders[]): void {
      patchState(store, (state) => ({
        ...state,
        usersWithOrders: transformedOrders,
      }));
    },
    updateOrderStatus(newStatus: Status, orderId: number): void {
      patchState(store, (state) => ({
        ...state,
        usersWithOrders: state.usersWithOrders.map((userWithOrders) => ({
          ...userWithOrders,
          orders: userWithOrders.orders.map((order) =>
            order.id === orderId ? { ...order, status: newStatus } : order,
          ),
        })),
      }));
    },
  })),

  withHooks({
    onInit(store): void {
      const token = inject(StorageService).getData<string>(storageKeys.token);
      if (token) store.updateToken(token);
    },
  }),
);
