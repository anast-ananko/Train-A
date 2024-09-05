import { ApiStation } from '../../admin/stations/stations.model';

export interface SearchRequest {
  fromLatitude: number;
  fromLongitude: number;
  toLatitude: number;
  toLongitude: number;
  time?: string | number;
}

interface Geolocation {
  latitude: number;
  longitude: number;
}

interface Station {
  stationId: number;
  city: string;
  geolocation: Geolocation;
}

export interface Route {
  id: number;
  path: number[];
  carriages: string[];
  schedule: Schedule[];
}

export interface Schedule {
  rideId: number;
  segments: Segment[];
}

export interface Segment {
  time: string[];
  price: { [key: string]: number };
  occupiedSeats: number[];
}

export interface SearchResponse {
  from: Station;
  to: Station;
  routes: Route[];
}

export interface RideDetailsResponse {
  rideId: number;
  routeId: number;
  path: number[];
  carriages: string[];
  schedule: {
    segments: Segment[];
  };
}

export interface ErrorResponse {
  error: {
    message: string;
    reason: string;
  };
}

export type CarriagesResponse = Carriage[];

export interface Carriage {
  code: string;
  name: string;
  rows: number;
  leftSeats: number;
  rightSeats: number;
}

export interface CarriageWithPrice extends Carriage {
  price: number;
}

export interface SegmentDetails {
  startTime: string;
  endTime: string;
  totalPrices: { [key: string]: number };
  availableSeats: {
    carriageName: string;
    carClassName: string;
    availableSeats: number;
  }[];
  intermediateStations: {
    stationName: string;
    arrivalTime?: string;
    departureTime?: string;
  }[];
  rideId: number;
  routeId: number;
  fromCity: string;
  toCity: string;
  occupiedSeats: number[];
  carClassNames: { [key: string]: string };
}

export interface TripResolveData {
  ride: RideDetailsResponse;
  carriages: CarriagesResponse;
}

export type StationResponse = ApiStation[];

export interface ConnectedStation {
  id: number;
  distance: number;
}
