import {
  signalStore,
  withMethods,
  withState,
  patchState,
  withHooks,
} from '@ngrx/signals';
import { inject } from '@angular/core';
import { StoreState, UserData } from './store-types';
import { StorageService } from '../core/services/storage.service';
import { Carriage } from '../shared/models/carriage';
import { TrainRoute } from '../shared/models/trainRoute';
import { Station } from '../shared/models/station';

const storageKeys = {
  token: 'token-7a52ea2e',
};

const initialState: StoreState = {
  userData: {},
  token: undefined,
  stations: [],
  carriages: [],
  routes: [],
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
    updateStations(stations: Station[]): void {
      patchState(store, (state) => ({
        ...state,
        stations,
      }));
    },
    updateCarriages(carriages: Carriage[]): void {
      patchState(store, (state) => ({
        ...state,
        carriages,
      }));
    },
    updateRoutes(routes: TrainRoute[]): void {
      patchState(store, (state) => ({
        ...state,
        routes,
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
