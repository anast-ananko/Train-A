import { Injectable, inject } from '@angular/core';
import { FetchClient } from '../fetch/fetchClient.service';
import {
  Carriage,
  Order,
  Station,
  User,
} from '../../../shared/models/order.model';
import { FetchResult } from '../fetch/fetch.model';

@Injectable({
  providedIn: 'root',
})
export class OrderService {
  readonly fetchClient = inject(FetchClient);

  getUsers(): Promise<FetchResult<User[]>> {
    return this.fetchClient.fetch<User[]>('/api/users', { method: 'GET' });
  }

  fetchAllOrders(): Promise<FetchResult<Order[]>> {
    return this.fetchClient.fetch<Order[]>('/api/order', {
      method: 'GET',
      params: { all: 'true' },
    });
  }

  fetchUserOrders(): Promise<FetchResult<Order[]>> {
    return this.fetchClient.fetch<Order[]>('/api/order');
  }

  fetchStations(): Promise<FetchResult<Station[]>> {
    return this.fetchClient.fetch<Station[]>('/api/station');
  }

  deleteOrder(orderId: number): Promise<FetchResult<unknown>> {
    return this.fetchClient.fetch(`/api/order/${orderId}`, {
      method: 'DELETE',
    });
  }

  fetchCarriages(): Promise<FetchResult<Carriage[]>> {
    return this.fetchClient.fetch<Carriage[]>('/api/carriage');
  }
}
