import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  Carriage,
  CarriageCode,
  CreateCarriage,
} from '../../../shared/models/carriage';

@Injectable({
  providedIn: 'root',
})
export class CarriagesService {
  constructor(private readonly http: HttpClient) {}

  getCarriages(): Observable<Carriage[]> {
    return this.http.get<Carriage[]>('/api/carriage');
  }

  createCarriage(body: CreateCarriage): Observable<CarriageCode> {
    console.log(body);
    return this.http.post<CarriageCode>('/api/carriage', body);
  }
}
