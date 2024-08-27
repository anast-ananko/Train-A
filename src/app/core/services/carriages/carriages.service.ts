import { HttpClient, HttpHeaders } from '@angular/common/http';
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
export class CarriagesService {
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

  getStations(): Observable<Station[]> {
    return this.http.get<Station[]>('/api/station');
  }
}
