import { Injectable } from '@angular/core';
import { Resolve, ActivatedRouteSnapshot, Router } from '@angular/router';
import { Observable, switchMap, of, from, forkJoin } from 'rxjs';
import { FetchClient } from '../services/fetch/fetchClient.service';
import {
  RideDetailsResponse,
  CarriagesResponse,
  TripResolveData,
} from '../../pages/home/search/search.models';

@Injectable({
  providedIn: 'root',
})
export class TripResolver implements Resolve<TripResolveData | undefined> {
  constructor(
    private readonly router: Router,
    private readonly fetchClient: FetchClient,
  ) {}

  resolve(
    route: ActivatedRouteSnapshot,
  ): Observable<TripResolveData | undefined> {
    const rideId = route.paramMap.get('rideId');
    if (!rideId) return this.tripNotFound();

    const rideDetails$ = from(
      this.fetchClient.fetch<RideDetailsResponse>(`/api/search/${rideId}`),
    );

    const carriages$ = from(
      this.fetchClient.fetch<CarriagesResponse>('/api/carriage'),
    );

    return forkJoin([rideDetails$, carriages$]).pipe(
      switchMap(([rideDetails, carriages]) => {
        if (rideDetails.data && carriages.data) {
          return of({
            ride: rideDetails.data,
            carriages: carriages.data,
          });
        }
        return this.tripNotFound();
      }),
    );
  }

  private tripNotFound(): Observable<undefined> {
    this.router.navigate(['/404']);
    return of(undefined);
  }
}
