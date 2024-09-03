import { Injectable, inject } from '@angular/core';
import {
  CreateNewRideResponse,
  Route,
  Segment,
} from '../../../shared/models/ride.model';
import { FetchResult } from '../../../core/services/fetch/fetch.model';
import { FetchClient } from '../../../core/services/fetch/fetchClient.service';
import { Store } from '../../../store/store';
import { createRidePlaceholder } from './ride.helpers';

@Injectable({
  providedIn: 'root',
})
export class RideService {
  readonly fetchClient = inject(FetchClient);
  readonly store = inject(Store);

  fetchRides(routeId: number): Promise<FetchResult<Route>> {
    return this.fetchClient.fetch<Route>(`/api/route/${routeId}`);
  }

  createRide(): Promise<FetchResult<CreateNewRideResponse>> {
    const routeId = this.store.routeDetails().id;
    const segmentsLength = this.store.routeDetails().path.length - 1;
    const carriges = [...new Set(this.store.routeDetails().carriages)];

    const body = { segments: createRidePlaceholder(segmentsLength, carriges) };

    console.log(body);

    return this.fetchClient.fetch<CreateNewRideResponse>(
      `/api/route/${routeId}/ride`,
      {
        method: 'POST',
        body,
      },
    );
  }

  updateRide(
    routeId: number,
    rideId: number,
    segments: Segment[],
  ): Promise<FetchResult<unknown>> {
    return this.fetchClient.fetch(`/api/route/${routeId}/ride/${rideId}`, {
      method: 'PUT',
      body: { segments },
    });
  }

  deleteRide(routeId: number, rideId: number): Promise<FetchResult<unknown>> {
    return this.fetchClient.fetch(`/api/route/${routeId}/ride/${rideId}`, {
      method: 'DELETE',
    });
  }
}
