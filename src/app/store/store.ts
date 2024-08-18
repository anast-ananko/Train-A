import { signalStore, withMethods, withState } from '@ngrx/signals';
import { StoreState } from './store-types';

const initialState: StoreState = {};

export const Store = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withMethods((store) => ({})),
);
