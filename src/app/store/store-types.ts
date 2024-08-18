type UserData = {
  name?: string | null;
  email?: string;
  id?: number;
  role?: 'user' | 'manager';
};

export type StoreState = {
  userData?: UserData;
};
