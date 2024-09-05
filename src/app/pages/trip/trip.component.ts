import {
  ChangeDetectionStrategy,
  Component,
  inject,
  ViewChild,
  TemplateRef,
  OnInit,
  ChangeDetectorRef,
  DestroyRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  TuiIcon,
  TuiDialogContext,
  TuiDialogService,
  TuiAlertService,
} from '@taiga-ui/core';
import type { PolymorpheusContent } from '@taiga-ui/polymorpheus';
import { CarriageDiagramComponent } from './carriage-diagram/carriage-diagram.component';
import { TripResolveData } from '../home/search/search.models';
import {
  getFormattedTime,
  getFormattedDate,
  getDuration,
} from '../../shared/helpers/date-utils';
import { TrainObj, CarriageObj } from './carriage.object';
import {
  getSegmentTimes,
  getCarriageClassName,
  calculateTotalPrices,
} from '../home/search/services/segment-details.utils';
import { SearchHintService } from '../admin/stations/service/searchHint.service';
import { MinStation, UserOrder } from '../admin/stations/stations.model';
import { FetchClient } from '../../core/services/fetch/fetchClient.service';
import { UserService } from '../../core/services/user.service';
import { NavigationStateService } from '../../core/services/navigation-state.service';
import { IndexDBService } from '../admin/stations/service/indexDB.service';

interface TripData {
  rideId: number;
  startTime: string;
  endTime: string;
  fromIndexInPath: number;
  toIndexInPath: number;
  stationFrom: MinStation;
  stationTo: MinStation;
  activeCarriageCode: string;
  totalPrices: { [key: string]: number };
  carClassNames: { [key: string]: string };
}

interface ReservedData {
  selectedSeat?: number;
  carriage?: CarriageObj;
}

interface ApiOrders {
  id: number;
  userId: number;
  routeId: number;
  rideId: number;
  seatId: number;
  path: number[];
  carriages: string[];
  stationStart: number;
  stationEnd: number;
  schedule: Schedule;
  status: 'active' | 'rejected';
}

interface ScheduleSegment {
  time: string[];
  price: {
    [key: string]: number;
  };
}

interface Schedule {
  segments: ScheduleSegment[];
}

@Component({
  selector: 'app-trip',
  standalone: true,
  imports: [CommonModule, CarriageDiagramComponent, TuiIcon],
  templateUrl: './trip.component.html',
  styleUrl: './trip.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TripComponent implements OnInit {
  private readonly dialogs = inject(TuiDialogService);
  private readonly alerts = inject(TuiAlertService);
  @ViewChild('template', { static: true }) template!: TemplateRef<unknown>;

  trip: TripResolveData = this.route.snapshot.data['trip'];
  train!: TrainObj;
  tripData!: TripData;
  private disableReserve = false;
  readonly reservedData: ReservedData = {};

  getFormattedTime = getFormattedTime;
  getFormattedDate = getFormattedDate;
  getDuration = getDuration;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly cdRef: ChangeDetectorRef,
    private readonly searchHintService: SearchHintService,
    private readonly destroyRef: DestroyRef,
    private readonly fetchClient: FetchClient,
    private readonly userService: UserService,
    private readonly navigationService: NavigationStateService,
    private readonly indexDBService: IndexDBService,
  ) {}

  ngOnInit(): void {
    this.train = new TrainObj(this.trip.ride.carriages, this.trip.carriages);
    this.calculateTripData();
    this.searchHintService.hintSubject
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.calculateTripData();
        this.cdRef.markForCheck();
      });
    this.searchHintService.getHint();
    this.getActiveOrders();

    console.log(
      '>> TRAIN:',
      `size = ${this.train.size()},`,
      `countSeats = ${this.train.countSeats()}`,
    );
    // const uniqueCarriages = this.train.getUniqueCarriages();
    // console.log(
    //   `count = ${uniqueCarriages
    //     .map((key, index) => `${key.code}-${uniqueCarriages[index].count}`)
    //     .join(', ')}`,
    // );
    // console.log(
    //   `availableSeats = ${uniqueCarriages
    //     .map(
    //       (key, index) =>
    //         `${key.code}-${uniqueCarriages[index].availableSeats}`,
    //     )
    //     .join(', ')}`,
    // );
    // console.log(
    //   `price = ${uniqueCarriages
    //     .map((key, index) => `${key.code}-${uniqueCarriages[index].price}`)
    //     .join(', ')}`,
    // );
  }

  applyTrainFilter(code: string): void {
    this.setSelectedSeat(undefined);
    this.tripData.activeCarriageCode = code;
    this.cdRef.markForCheck();
  }

  getCarriagesByFilter(): CarriageObj[] {
    return this.train.carriages.filter(
      (obj) => obj.code === this.tripData.activeCarriageCode,
    );
  }

  calculateTripData(): void {
    const { queryParamMap } = this.route.snapshot;
    const from = Number(queryParamMap.get('from'));
    const to = Number(queryParamMap.get('to'));
    const car = String(queryParamMap.get('car'));

    const rideDetail = this.trip.ride;

    const fromIndexInPath = rideDetail.path.indexOf(from);
    const toIndexInPath = rideDetail.path.indexOf(to);

    const schedule = {
      rideId: rideDetail.rideId,
      segments: rideDetail.schedule.segments,
    };

    const activeSegments = rideDetail.schedule.segments.slice(
      fromIndexInPath,
      toIndexInPath,
    );
    const occupiedSeatsTotal = [
      ...new Set(activeSegments.flatMap((segment) => segment.occupiedSeats)),
    ];
    this.train.carriages.forEach((carObj) =>
      carObj.setOccupiedSeats(occupiedSeatsTotal),
    );

    this.train.clearPrice();
    activeSegments.forEach((segment) => {
      Object.keys(segment.price).forEach((key) => {
        this.train.carTypes[key].price += segment.price[key];
      });
    });

    const { startTime, endTime } = getSegmentTimes(
      schedule,
      fromIndexInPath,
      toIndexInPath,
    );

    const totalPrices = calculateTotalPrices(
      schedule,
      fromIndexInPath,
      toIndexInPath,
    );

    const carClassNames = Object.keys(totalPrices).reduce(
      (acc, key) => {
        const carriageNumber = parseInt(key.match(/\d+/)?.[0] || '0', 10);
        acc[key] = getCarriageClassName(carriageNumber);
        return acc;
      },
      {} as { [key: string]: string },
    );

    this.tripData = {
      rideId: rideDetail.rideId,
      startTime,
      endTime,
      fromIndexInPath,
      toIndexInPath,
      stationFrom: this.searchHintService.getMinStation(from),
      stationTo: this.searchHintService.getMinStation(to),
      activeCarriageCode: car,
      totalPrices,
      carClassNames,
    };
  }

  getIntermediateStations(): {
    stationName: string;
    arrivalTime?: string;
    departureTime?: string;
  }[] {
    const rideDetail = this.trip.ride;
    const schedule = {
      rideId: rideDetail.rideId,
      segments: rideDetail.schedule.segments,
    };
    const fromIndex = this.tripData.fromIndexInPath;
    const toIndex = this.tripData.toIndexInPath;
    const fromCity = this.tripData.stationFrom.city;
    const toCity = this.tripData.stationTo.city;

    const firstSegment = schedule.segments[fromIndex];
    const lastSegment = schedule.segments[toIndex - 1];
    return [
      {
        stationName: fromCity,
        departureTime: firstSegment.time[0],
      },
      ...schedule.segments
        .slice(fromIndex, toIndex - 1)
        .map((segment, index, array) => ({
          stationName: this.searchHintService.getMinStation(
            this.trip.ride.path[fromIndex + index + 1],
          ).city,
          arrivalTime: segment.time[1],
          departureTime: array[index + 1]
            ? array[index + 1].time[0]
            : segment.time[1],
        })),
      {
        stationName: toCity,
        arrivalTime: lastSegment.time[1],
      },
    ];
  }

  goBack(): void {
    const previousUrl = this.navigationService.goBack();
    if (previousUrl) {
      this.router.navigateByUrl(previousUrl);
    } else {
      this.router.navigate(['/']);
    }
  }

  setSelectedSeat(car: CarriageObj | undefined): void {
    this.reservedData.carriage = car;
    this.reservedData.selectedSeat =
      car && car.selectedSeat ? car.selectedSeat : undefined;
  }

  isLogin(): boolean {
    return typeof this.userService.me().role === 'string';
  }

  getActiveOrders(): void {
    if (this.isLogin()) {
      this.fetchClient.fetch<ApiOrders[]>('/api/order').then((result) => {
        if (result.data) {
          console.log('INIT RESERVED');
          this.disableReserve = result.data
            .filter((data) => data.status === 'active')
            .map((data) => data.rideId)
            .includes(this.trip.ride.rideId);
        }
      });
    }
  }

  reserveSeat(): void {
    if (this.isLogin() && !this.disableReserve) {
      const { selectedSeat, carriage } = this.reservedData;
      if (!selectedSeat || !carriage) return;
      this.fetchClient
        .fetch('/api/order', {
          method: 'POST',
          body: {
            rideId: this.trip.ride.rideId,
            seat: carriage.convertNumber(selectedSeat),
            stationStart: this.tripData.stationFrom.id,
            stationEnd: this.tripData.stationTo.id,
          },
        })
        .then((result) => {
          if (!result.error) {
            this.showNotification('Your seat has been successfully reserved');
            this.disableReserve = true;
          } else {
            this.showNotification(
              'Unknown error see console for details',
              'Error',
              'error',
            );
            console.error('Error:', result.error);
          }
          this.setSelectedSeat(undefined);
          carriage.setOccupiedSeats([carriage.convertNumber(selectedSeat)]);

          const order: UserOrder = {
            rideId: this.trip.ride.rideId,
            price: this.train.carTypes[carriage.code].price,
            status: 'active',
          };
          const key = this.userService.me().email || '-';
          this.indexDBService.writeOrder(key, order);
          this.cdRef.detectChanges();
        });
    } else if (this.disableReserve) {
      this.showNotification(
        'You cannot reserve a seat on a train that already has a reservation.' +
          'You need to cancel your previous reservation and create a new one.',
        'Reserve disabled',
        'warning',
      );
      this.setSelectedSeat(undefined);
    } else {
      this.showNotification(
        'Authentication required',
        'You must first log in',
        'warning',
      );
      this.setSelectedSeat(undefined);
    }
  }

  showDialog(content: PolymorpheusContent<TuiDialogContext>): void {
    this.dialogs
      .open(content, {
        data: { stations: this.getIntermediateStations() },
      })
      .subscribe();
  }

  showNotification(
    message: string,
    label = 'Reserve',
    appearance: 'error' | 'success' | 'warning' = 'success',
  ): void {
    this.alerts
      .open(message, {
        label,
        appearance,
        autoClose: 7000,
      })
      .subscribe();
  }
}
