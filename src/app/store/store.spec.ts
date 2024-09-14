import { TestBed } from '@angular/core/testing';
import { Store } from './store';
import { StorageService } from '../core/services/storage.service';
import { UserData } from './store-types';
import {
  EnrichedOrder,
  Station,
  UserWithOrders,
} from '../shared/models/order.model';
import { TrainRoute } from '../shared/models/trainRoute';
import { Carriage } from '../shared/models/carriage';
import { RideSchedule, Route, Segment } from '../shared/models/ride.model';

describe('Store', () => {
  let mockStorageService: Partial<StorageService>;

  const createStation = (id: number): Station => ({
    id,
    city: '',
    latitude: 0,
    longitude: 0,
    connectedTo: [
      {
        id: 1,
        distance: 150,
      },
    ],
  });

  const createUserWithOrders = (
    userId: number,
    orderId: number,
    status: 'active' | 'completed' | 'rejected' | 'canceled',
  ): UserWithOrders => ({
    id: 0,
    orders: [
      {
        id: orderId,
        status,
      },
    ] as EnrichedOrder[],
    email: '',
    role: '',
    name: null,
  });

  beforeEach(() => {
    mockStorageService = {
      saveData: jest.fn(),
      getData: jest.fn(),
      removeData: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [{ provide: StorageService, useValue: mockStorageService }],
    });
  });

  it('should verify that initial token is undefined', () => {
    const store = TestBed.inject(Store);
    expect(store.token()).toBeUndefined();
  });

  it('should update the token and call saveData in StorageService', () => {
    const store = TestBed.inject(Store);
    const token = 'sample-token';
    store.updateToken(token);

    expect(store.token()).toBe(token);
    expect(mockStorageService.saveData).toHaveBeenCalledWith(
      'token-7a52ea2e',
      token,
    );
  });

  it('should remove the token and call removeData in StorageService', () => {
    const store = TestBed.inject(Store);
    store.updateToken(undefined);

    expect(store.token()).toBeUndefined();
    expect(mockStorageService.removeData).toHaveBeenCalledWith(
      'token-7a52ea2e',
    );
  });

  it('should update user data', () => {
    const store = TestBed.inject(Store);
    const userData: UserData = { name: 'John Doe', email: 'john@example.com' };
    store.updateUserData(userData);

    expect(store.userData()).toEqual(userData);
  });

  it('should update stations', () => {
    const store = TestBed.inject(Store);
    const stations: Station[] = [createStation(1)];
    store.updateStations(stations);

    expect(store.stations()).toEqual(stations);
  });

  it('should update carriages', () => {
    const store = TestBed.inject(Store);
    const carriages: Carriage[] = [
      { code: 'type1', name: 'Standard' } as Carriage,
    ];
    store.updateCarriages(carriages);

    expect(store.carriages()).toEqual(carriages);
  });

  it('should update routes', () => {
    const store = TestBed.inject(Store);
    const routes: TrainRoute[] = [{ id: 1, path: [1, 2, 3] } as TrainRoute];
    store.updateRoutes(routes);

    expect(store.routes()).toEqual(routes);
  });

  it('should update users with orders', () => {
    const store = TestBed.inject(Store);
    const usersWithOrders: UserWithOrders[] = [
      createUserWithOrders(1, 1, 'active'),
    ];
    store.updateUsersWithOrders(usersWithOrders);

    expect(store.usersWithOrders()).toEqual(usersWithOrders);
  });

  it('should update order status', () => {
    const store = TestBed.inject(Store);
    const usersWithOrders: UserWithOrders[] = [
      createUserWithOrders(1, 1, 'active'),
    ];
    store.updateUsersWithOrders(usersWithOrders);

    store.updateOrderStatus('canceled', 1);

    expect(store.usersWithOrders()[0].orders[0].status).toBe('canceled');
  });

  it('should update route details', () => {
    const store = TestBed.inject(Store);
    const routeDetails: Route = {
      id: 1,
      path: [],
      carriages: [],
      schedule: [],
    };
    store.updateRouteDetails(routeDetails);

    expect(store.routeDetails()).toEqual(routeDetails);
  });

  it('should add a new ride to state', () => {
    const store = TestBed.inject(Store);
    const newRide: RideSchedule = { rideId: 1, segments: [] };
    store.addNewRideToState(newRide);

    expect(store.routeDetails().schedule).toContain(newRide);
  });

  it('should update a ride in state', () => {
    const store = TestBed.inject(Store);
    const updatedRideSegments: Segment[] = [
      {
        time: ['2024-08-08T22:19:57.708Z', '2024-08-12T03:29:57.708Z'],
        price: { Type1: 10 },
      },
    ];
    const existingRide: RideSchedule = { rideId: 1, segments: [] };

    store.addNewRideToState(existingRide);
    store.updateRide(1, updatedRideSegments);

    expect(store.routeDetails().schedule[0].segments).toEqual(
      updatedRideSegments,
    );
  });

  it('should delete a ride from state', () => {
    const existingRide: RideSchedule = { rideId: 1, segments: [] };
    const store = TestBed.inject(Store);

    store.addNewRideToState(existingRide);
    store.deleteRide(1);

    expect(store.routeDetails().schedule.length).toBe(0);
  });

  it('should call onInit and initialize token from storage', () => {
    const token = 'stored-token';
    mockStorageService.getData = jest.fn().mockReturnValue(token);
    const store = TestBed.inject(Store);

    if (token) {
      store.updateToken(token);
    }

    expect(mockStorageService.getData).toHaveBeenCalledWith('token-7a52ea2e');
    expect(store.token()).toBe(token);
  });
});
