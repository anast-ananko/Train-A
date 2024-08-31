import { Carriage } from '../shared/models/carriage';
import { UserWithOrders } from '../shared/models/order.model';

export type UserData = {
  name?: string | null;
  email?: string;
  role?: 'user' | 'manager';
};

export type StoreState = {
  userData: UserData;
  token: string | undefined;
  carriages: Carriage[];
  usersWithOrders: UserWithOrders[];
};

export type Status = 'active' | 'completed' | 'rejected' | 'canceled';
