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

const storageKeys = {
  token: 'token-7a52ea2e',
};

const initialState: StoreState = {
  userData: {},
  token: undefined,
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

    // Left for compatibility (removed):
    updateStateOnLogout(): void {
      patchState(store, (state) => ({
        ...state,
        userData: {},
      }));
    },
    // Left for compatibility (removed):
    addUserDataOnSignIn(userDataFromAPI: UserData): void {
      patchState(store, (state) => ({
        ...state,
        userData: userDataFromAPI,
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
