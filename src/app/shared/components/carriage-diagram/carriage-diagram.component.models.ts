export interface Seat {
  number: number;
  active: boolean;
  sold: boolean;
  direction: 'forward' | 'backward';
}

export interface Row {
  left: Seat[];
  right: Seat[];
}
