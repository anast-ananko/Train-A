import { Carriage } from '../shared/models/carriage';
import { Station } from '../shared/models/station';
import { TrainRoute } from '../shared/models/trainRoute';
import { UserWithOrders } from '../shared/models/order.model';

export type UserData = {
  name?: string | null;
  email?: string;
  role?: 'user' | 'manager';
};

export type StoreState = {
  userData: UserData;
  token: string | undefined;
  stations: Station[];
  carriages: Carriage[];
  routes: TrainRoute[];
  usersWithOrders: UserWithOrders[];
};

export type Status = 'active' | 'completed' | 'rejected' | 'canceled';
