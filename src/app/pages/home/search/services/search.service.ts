import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { FetchClient } from '../../../../core/services/fetch/fetchClient.service';
import { FetchResult } from '../../../../core/services/fetch/fetch.model';
import { Store } from '../../../../store/store';
import {
  SearchRequest,
  SearchResponse,
  CarriagesResponse,
  RideDetailsResponse,
  StationResponse,
} from '../search.models';

export interface SearchResultsData {
  responce: SearchResponse;
  date: Date;
}

@Injectable({
  providedIn: 'root',
})
export class SearchService {
  private readonly store = inject(Store);
  private readonly searchResultsSubject =
    new BehaviorSubject<SearchResponse | null>(null);

  private readonly carriagesSubject =
    new BehaviorSubject<CarriagesResponse | null>(null);

  private readonly rideDetailsSubject =
    new BehaviorSubject<RideDetailsResponse | null>(null);

  private readonly stationSubject = new BehaviorSubject<StationResponse | null>(
    null,
  );

  private readonly noErrorsSubject = new BehaviorSubject<boolean>(true);

  resultsSubject = new BehaviorSubject<SearchResultsData | null>(null);
  resultSearch$ = this.resultsSubject.asObservable();

  searchResults$: Observable<SearchResponse | null> =
    this.searchResultsSubject.asObservable();

  carriagesResults$: Observable<CarriagesResponse | null> =
    this.carriagesSubject.asObservable();

  rideDetails$: Observable<RideDetailsResponse | null> =
    this.rideDetailsSubject.asObservable();

  statiosResults$: Observable<StationResponse | null> =
    this.stationSubject.asObservable();

  errors$: Observable<boolean> = this.noErrorsSubject.asObservable();

  constructor(private readonly fetchClient: FetchClient) {}

  async getSearchResults(
    request: SearchRequest,
  ): Promise<FetchResult<SearchResponse>> {
    const result = await this.fetchClient.fetch<SearchResponse>('/api/search', {
      method: 'GET',
      params: { ...request },
    });

    if (result && result.data) {
      this.searchResultsSubject.next(result.data);
    } else {
      // this.searchResultsSubject.next(false);
    }

    return result;
  }

  setSearchResult(data: SearchResultsData | null): void {
    this.resultsSubject.next(data);
  }

  setError(): void {
    // console.log('SET ERROR');
    this.noErrorsSubject.next(false);
  }

  async getRideDetails(
    rideId: number,
  ): Promise<FetchResult<RideDetailsResponse>> {
    const result = await this.fetchClient.fetch<RideDetailsResponse>(
      `/api/search/${rideId}`,
      {
        method: 'GET',
      },
    );

    if (result && result.data) {
      this.rideDetailsSubject.next(result.data);
    } else {
      this.rideDetailsSubject.next(null);
    }

    console.log('getRideDetails result:', result);
    return result;
  }

  async getCarriages(): Promise<FetchResult<CarriagesResponse>> {
    const carriages = await this.fetchClient.fetch<CarriagesResponse>(
      '/api/carriage',
      {
        method: 'GET',
      },
    );

    if (carriages && carriages.data) {
      this.store.updateCarriages(carriages.data);
      this.carriagesSubject.next(carriages.data);
    } else {
      this.carriagesSubject.next(null);
    }

    return carriages;
  }

  async getStations(): Promise<FetchResult<StationResponse>> {
    const result = await this.fetchClient.fetch<StationResponse>(
      `/api/station`,
      {
        method: 'GET',
      },
    );
    if (result && result.data) {
      this.stationSubject.next(result.data);
    } else {
      this.stationSubject.next(null);
    }
    return result;
  }
}
