import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { StoreState, UserData } from './store-types';

const initialState: StoreState = {
  userData: {},
};

export const Store = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withMethods((store) => ({
    updateStateOnLogout(): void {
      patchState(store, () => ({
        userData: {},
      }));
    },
    addUserDataOnSignIn(userDataFromAPI: UserData): void {
      patchState(store, () => ({
        userData: {
          name: userDataFromAPI.name,
          email: userDataFromAPI.email,
          role: userDataFromAPI.role,
        },
      }));
    },

    updateUserData(updatedUserData: UserData): void {
      patchState(store, () => ({
        userData: {
          name: updatedUserData.name,
          email: updatedUserData.email,
          role: updatedUserData.role,
        },
      }));
    },
  })),
);
