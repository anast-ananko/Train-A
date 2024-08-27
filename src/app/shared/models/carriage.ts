export interface Carriage {
  code: string;
  name: string;
  rows: number;
  leftSeats: number;
  rightSeats: number;
}

export type CarriageCode = Pick<Carriage, 'code'>;

export type CreateCarriage = Omit<Carriage, 'code'>;
