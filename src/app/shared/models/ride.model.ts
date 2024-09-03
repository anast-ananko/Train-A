export interface Segment {
  time: [string, string];
  price: { [carriageType: string]: number };
}

export interface Price {
  [carriageType: string]: number;
}

export interface CarriagePrice {
  key: string;
  value: number;
}

export interface RideSchedule {
  rideId: number;
  segments: Segment[];
}

export interface Route {
  id: number;
  path: number[];
  carriages: string[];
  schedule: RideSchedule[];
}

export interface TransformedRoute {
  id: number;
  path: { stationId: number; stationName: string }[];
  carriages: { code: string; name: string }[];
  schedule: RideSchedule[];
}

export interface CreateNewRideResponse {
  id: number;
}
