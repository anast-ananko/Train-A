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
  withMethods((store) => {
    const storage = inject(StorageService);
    const updateToken = (token?: string): void => {
      if (token) {
        storage.saveData(storageKeys.token, token);
      } else {
        storage.removeData(storageKeys.token);
      }
      patchState(store, (state) => ({
        ...state,
        token,
      }));
    };
    const updateUserData = (userData?: UserData): void => {
      patchState(store, (state) => ({
        ...state,
        userData: userData || {},
      }));
    };

    // Left for compatibility (maybe removed):
    const updateStateOnLogout = (): void => {
      updateUserData();
    };
    const addUserDataOnSignIn = (userDataFromAPI: UserData): void => {
      updateUserData(userDataFromAPI);
    };

    return {
      updateToken,
      updateUserData,
      updateStateOnLogout,
      addUserDataOnSignIn,
    };
  }),

  withHooks({
    onInit(store): void {
      const token = inject(StorageService).getData<string>(storageKeys.token);
      if (token) store.updateToken(token);
    },
  }),
);
