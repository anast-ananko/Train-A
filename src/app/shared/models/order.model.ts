export interface Order {
  id: number;
  rideId: number;
  routeId: number;
  seatId: number;
  userId: number;
  status: 'active' | 'completed' | 'rejected' | 'canceled';
  path: number[];
  carriages: string[];
  schedule: Schedule;
  stationEnd: number;
  stationStart: number;
}

export interface EnrichedOrder extends Order {
  stationStartName: string;
  stationEndName: string;
  pathNames: string[];
  userSegments: Segments[];
  carriageType: string;
  carNumber: number;
  seatNumber: number;
  price: number;
  stopsTime: string[];
}
export interface Segments {
  time: string[];
  price: { [key: string]: number };
}

export interface Carriage {
  code: string;
  name: string;
  rows: number;
  leftSeats: number;
  rightSeats: number;
}

export interface Schedule {
  segments: {
    time: string[];
    price: { [key: string]: number };
  }[];
}

export interface User {
  id: number;
  email: string;
  role: string;
  name: string | null;
}

export interface UserWithOrders extends User {
  orders: EnrichedOrder[];
}

export interface Station {
  id: number;
  city: string;
  latitude: number;
  longitude: number;
  connectedTo: [{ id: number; distance: number }];
}
