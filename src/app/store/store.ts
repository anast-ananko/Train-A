import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { inject } from '@angular/core';
import { StoreState } from './store-types';
import { UserService } from '../core/services/user/user.service';

const initialState: StoreState = {
  userData: {},
};

export const Store = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withMethods((store, userService = inject(UserService)) => ({
    async loadUser(): Promise<void> {
      const user = await userService.fetchUser();

      user.subscribe(data => patchState(store, { userData: data }));
    },
  }))
);
