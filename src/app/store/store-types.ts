import { Carriage } from '../shared/models/carriage';
import { TrainRoute } from '../shared/models/trainRoute';

export type UserData = {
  name?: string | null;
  email?: string;
  role?: 'user' | 'manager';
};

export type StoreState = {
  userData: UserData;
  token: string | undefined;
  carriages: Carriage[];
  routes: TrainRoute[];
};
