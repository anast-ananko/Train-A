import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  Carriage,
  CarriageCode,
  CreateCarriage,
} from '../../../shared/models/carriage';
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
  constructor(private readonly http: HttpClient) {}

  getCarriages(): Observable<Carriage[]> {
    return this.http.get<Carriage[]>('/api/carriage');
  }

  createCarriage(body: CreateCarriage): Observable<CarriageCode> {
    return this.http.post<CarriageCode>('/api/carriage', body);
  }

  updateCarriage(body: CreateCarriage, code: string): Observable<CarriageCode> {
    return this.http.put<CarriageCode>(`/api/carriage/${code}`, body);
  }

  getRoutes(): Observable<TrainRoute[]> {
    return this.http.get<TrainRoute[]>('/api/route');
  }

  createRoute(body: CreateTrainRoute): Observable<TrainRouteCode> {
    return this.http.post<TrainRouteCode>('/api/route', body);
  }

  updateRoute(body: CreateTrainRoute, id: number): Observable<TrainRouteCode> {
    return this.http.put<TrainRouteCode>(`/api/route/${id}`, body);
  }

  deleteRoute(id: number): Observable<HttpResponse<void>> {
    return this.http.delete<void>(`/api/route/${id}`, {
      observe: 'response',
    });
  }

  getStations(): Observable<Station[]> {
    return this.http.get<Station[]>('/api/station');
  }
}
