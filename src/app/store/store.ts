import {
  signalStore,
  withMethods,
  withState,
  patchState,
  withHooks,
} from '@ngrx/signals';
import { inject } from '@angular/core';
import { Station, UserWithOrders } from '../shared/models/order.model';
import { Status, StoreState, UserData } from './store-types';
import { StorageService } from '../core/services/storage.service';
import { Carriage } from '../shared/models/carriage';
import { TrainRoute } from '../shared/models/trainRoute';
import { RideSchedule, Route, Segment } from '../shared/models/ride.model';

const storageKeys = {
  token: 'token-7a52ea2e',
};

const initialState: StoreState = {
  userData: {},
  token: undefined,
  stations: [],
  carriages: [],
  routes: [],
  usersWithOrders: [],
  routeDetails: {
    id: -1,
    path: [],
    carriages: [],
    schedule: [],
  },
};

export const Store = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withMethods((store, storage = inject(StorageService)) => ({
    updateToken(token?: string): void {
      if (token) {
        storage.saveData(storageKeys.token, token);
      } else {
        storage.removeData(storageKeys.token);
      }
      patchState(store, (state) => ({
        ...state,
        token,
      }));
    },
    updateUserData(userData?: UserData): void {
      patchState(store, (state) => ({
        ...state,
        userData: userData || {},
      }));
    },
    updateStations(stations: Station[]): void {
      patchState(store, (state) => ({
        ...state,
        stations,
      }));
    },
    updateCarriages(carriages: Carriage[]): void {
      patchState(store, (state) => ({
        ...state,
        carriages,
      }));
    },
    updateRoutes(routes: TrainRoute[]): void {
      patchState(store, (state) => ({
        ...state,
        routes,
      }));
    },
    updateUsersWithOrders(transformedOrders: UserWithOrders[]): void {
      patchState(store, (state) => ({
        ...state,
        usersWithOrders: transformedOrders,
      }));
    },
    updateOrderStatus(newStatus: Status, orderId: number): void {
      patchState(store, (state) => ({
        ...state,
        usersWithOrders: state.usersWithOrders.map((userWithOrders) => ({
          ...userWithOrders,
          orders: userWithOrders.orders.map((order) =>
            order.id === orderId ? { ...order, status: newStatus } : order,
          ),
        })),
      }));
    },
    updateRouteDetails(ridesSchedule: Route): void {
      patchState(store, (state) => ({
        ...state,
        routeDetails: ridesSchedule,
      }));
    },
    addNewRideToState(newRide: RideSchedule): void {
      patchState(store, (state) => ({
        ...state,
        routeDetails: {
          ...state.routeDetails,
          schedule: [...state.routeDetails.schedule, newRide],
        },
      }));
    },
    updateRide(rideId: number, updatedRideSegments: Segment[]): void {
      patchState(store, (state) => ({
        ...state,
        routeDetails: {
          ...state.routeDetails,
          schedule: [...state.routeDetails.schedule].map((ride) => {
            return {
              ...ride,
              segments:
                ride.rideId === rideId ? updatedRideSegments : ride.segments,
            };
          }),
        },
      }));
    },
    deleteRide(rideId: number): void {
      patchState(store, (state) => ({
        ...state,
        routeDetails: {
          ...state.routeDetails,
          schedule: [...state.routeDetails.schedule].filter(
            (r) => r.rideId !== rideId,
          ),
        },
      }));
    },
  })),

  withHooks({
    onInit(store): void {
      const token = inject(StorageService).getData<string>(storageKeys.token);
      if (token) store.updateToken(token);
    },
  }),
);
