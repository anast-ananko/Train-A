import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
} from '@angular/core';
import { ActivatedRoute, RouterModule } from '@angular/router';
import {
  TuiButton,
  TuiIcon,
  TuiExpand,
  TuiDialogService,
} from '@taiga-ui/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TuiConfirmData, TUI_CONFIRM } from '@taiga-ui/kit';
import { RideService } from './ride.service';

import { Store } from '../../../store/store';
import { StationCardComponent } from './ride-station-card/station-card/station-card.component';
import { Segment } from '../../../shared/models/ride.model';
import { OrderService } from '../../../core/services/orders/orders.service';
import { Carriage, Station } from '../../../shared/models/order.model';
import {
  createCarriageMap,
  createRidePlaceholder,
  createStationMap,
  getCarriageName,
  getStationName,
} from './ride.helpers';

@Component({
  selector: 'app-ride',
  standalone: true,
  imports: [RouterModule, TuiButton, TuiIcon, StationCardComponent, TuiExpand],
  templateUrl: './ride.component.html',
  styleUrl: './ride.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RideComponent implements OnInit {
  protected expanded = false;
  expandedRide: { [key: number]: boolean } = {};

  routeId: number | null = null;
  private readonly route = inject(ActivatedRoute);
  private readonly rideService = inject(RideService);
  private readonly ordersService = inject(OrderService);
  private readonly store = inject(Store);
  private readonly destroyRef = inject(DestroyRef);

  private readonly dialogs = inject(TuiDialogService);

  readonly rides = computed(() => this.store.routeDetails().schedule);
  readonly path = computed(() => this.store.routeDetails().path);
  readonly routeCarriages = computed(() => this.store.routeDetails().carriages);

  stations: Station[] = [];
  carriages: Carriage[] = [];

  stationMap: Map<number, string> = new Map();
  carriageMap: Map<string, string> = new Map();

  ngOnInit(): void {
    this.routeId = +this.route.snapshot.paramMap.get('id')!;

    Promise.all([
      this.ordersService.fetchCarriages(),
      this.ordersService.fetchStations(),
      this.rideService.fetchRides(this.routeId),
    ])

      .then(([carriagesResponse, stationsResponse, ridesResponse]) => {
        this.stations = stationsResponse.data || [];
        this.carriages = carriagesResponse.data || [];
        const routeDetails = ridesResponse.data;
        this.store.updateRouteDetails(routeDetails!);

        this.stationMap = createStationMap(this.stations);
        this.carriageMap = createCarriageMap(this.carriages);
      });
  }

  getStationName(stationId: number): string {
    return getStationName(stationId, this.stationMap);
  }

  getCarriageName(carriageCode: string): string {
    return getCarriageName(carriageCode, this.carriageMap);
  }
  /**
   * Returns time from the correct segments for stations, based on isFirst/isLast station.
   * @param index
   * @param segments
   * @returns
   */
  getTimesForStation(
    index: number,
    segments: Segment[],
  ): {
    departure: string | undefined;
    arrival: string | undefined;
    isFirst: boolean;
    isLast: boolean;
  } {
    const isFirst = index === 0;
    const isLast = index === this.path().length - 1;

    if (isFirst) {
      return {
        departure: segments[0]?.time[0],
        arrival: undefined,
        isFirst,
        isLast,
      };
    }

    if (isLast) {
      return {
        departure: undefined,
        arrival: segments[segments.length - 1]?.time[1],
        isFirst,
        isLast,
      };
    }

    return {
      departure: segments[index].time[0],
      arrival: segments[index - 1].time[1],
      isFirst,
      isLast,
    };
  }

  getSegmentForStation(
    index: number,
    segments: Segment[],
    path: number[],
  ): Segment {
    if (index === path.length - 1) {
      return segments[segments.length - 1];
    }
    return segments[index];
  }

  protected toggle(rideId: number): void {
    this.expandedRide[rideId] = !this.expandedRide[rideId];
  }

  isExpanded(rideId: number): boolean {
    return !!this.expandedRide[rideId];
  }
  /**
   * Sends fetch request to create new ride, fills the time and price for the segments using helper function, calls store patch method to update the state accordingly
   */
  onCreateClick(): void {
    this.rideService.createRide().then((response) => {
      const rideId = response.data?.id || 0;
      console.log(response);
      const segmentsLength = this.store.routeDetails().path.length - 1;
      const carriges = [...new Set(this.store.routeDetails().carriages)];
      const newRide = {
        rideId,
        segments: createRidePlaceholder(segmentsLength, carriges),
      };
      this.store.addNewRideToState(newRide);
    });
  }

  getToday(): string {
    const today = new Date().toISOString();
    return today;
  }

  onDeleteRideClick(rideId: number): void {
    const data: TuiConfirmData = {
      appearance: 'accent',
      content: 'there is no turning back after that',
      yes: 'DELETE',
      no: 'Cancel',
    };

    this.dialogs
      .open<boolean>(TUI_CONFIRM, {
        label: 'Are you sure you want to DELETE this order',
        size: 's',
        data,
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((response: boolean) => {
        if (response === true) {
          this.rideService
            .deleteRide(this.store.routeDetails().id, rideId)
            .then((deleteResponse) => {
              console.log(deleteResponse);
              this.store.deleteRide(rideId);
            });
        }
      });
  }
}
