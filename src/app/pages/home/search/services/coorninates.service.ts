import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import {
  PhotonResponse,
  parsePhotonResponse,
  Suggestion,
} from './osm.response.parser';

@Injectable({
  providedIn: 'root',
})
export class CoordinatesService {
  private readonly photonApiUrl = 'https://photon.komoot.io/api/?q=';

  constructor(private readonly http: HttpClient) {}

  searchCity(query: string): Observable<Suggestion[]> {
    return this.http
      .get<PhotonResponse>(`${this.photonApiUrl}${query}`)
      .pipe(map((response) => parsePhotonResponse(response)));
  }
}
