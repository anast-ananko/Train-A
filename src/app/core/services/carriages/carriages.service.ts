import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Carriage } from '../../../shared/models/carriage';

@Injectable({
  providedIn: 'root',
})
export class CarriagesService {
  constructor(private readonly http: HttpClient) {}

  loadCarriages(): Observable<Carriage[]> {
    return this.http.get<Carriage[]>('/api/carriage');
  }
}
