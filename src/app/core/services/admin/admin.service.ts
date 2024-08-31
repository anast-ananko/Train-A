import { HttpClient, HttpHeaders, HttpResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  Carriage,
  CarriageCode,
  CreateCarriage,
} from '../../../shared/models/carriage';
import { Store } from '../../../store/store';
import {
  CreateTrainRoute,
  TrainRoute,
  TrainRouteCode,
} from '../../../shared/models/trainRoute';
import { Station } from '../../../shared/models/station';

@Injectable({
  providedIn: 'root',
})
export class AdminService {
  readonly store = inject(Store);

  constructor(private readonly http: HttpClient) {}

  getCarriages(): Observable<Carriage[]> {
    return this.http.get<Carriage[]>('/api/carriage');
  }

  createCarriage(body: CreateCarriage): Observable<CarriageCode> {
    return this.http.post<CarriageCode>('/api/carriage', body, {
      headers: this.createHeaders(),
    });
  }

  updateCarriage(body: CreateCarriage, code: string): Observable<CarriageCode> {
    return this.http.put<CarriageCode>(`/api/carriage/${code}`, body, {
      headers: this.createHeaders(),
    });
  }

  private createHeaders(): HttpHeaders {
    return new HttpHeaders({
      Authorization: `Bearer ${this.store.token()}`,
    });
  }

  getRoutes(): Observable<TrainRoute[]> {
    return this.http.get<TrainRoute[]>('/api/route');
  }

  createRoute(body: CreateTrainRoute): Observable<TrainRouteCode> {
    return this.http.post<TrainRouteCode>('/api/route', body, {
      headers: this.createHeaders(),
    });
  }

  updateRoute(body: CreateTrainRoute, id: number): Observable<TrainRouteCode> {
    return this.http.put<TrainRouteCode>(`/api/route/${id}`, body, {
      headers: this.createHeaders(),
    });
  }

  deleteRoute(id: number): Observable<HttpResponse<void>> {
    return this.http.delete<void>(`/api/route/${id}`, {
      headers: this.createHeaders(),
      observe: 'response',
    });
  }

  getStations(): Observable<Station[]> {
    return this.http.get<Station[]>('/api/station');
  }
}
