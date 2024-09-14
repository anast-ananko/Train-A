import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  input,
  OnInit,
  signal,
} from '@angular/core';
import { KeyValuePipe, DatePipe } from '@angular/common';
import { TuiAlertService, TuiButton, TuiIcon } from '@taiga-ui/core';
import {
  FormArray,
  FormControl,
  FormGroup,
  NonNullableFormBuilder,
  ReactiveFormsModule,
} from '@angular/forms';
import {
  TuiInputDateTimeModule,
  TuiInputNumberModule,
  TuiTextfieldControllerModule,
} from '@taiga-ui/legacy';
import { TuiDay, TuiTime } from '@taiga-ui/cdk';
import { TuiCurrencyPipe } from '@taiga-ui/addon-commerce';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RideService } from '../../ride.service';
import { Store } from '../../../../../store/store';
import {
  CarriagePrice,
  Price,
  Segment,
} from '../../../../../shared/models/ride.model';
import { combineTime } from '../../ride.helpers';

type EditNames = 'time' | 'price';

@Component({
  selector: 'app-station-card',
  standalone: true,
  imports: [
    KeyValuePipe,
    TuiInputNumberModule,
    DatePipe,
    TuiButton,
    TuiIcon,
    ReactiveFormsModule,
    TuiInputDateTimeModule,
    TuiCurrencyPipe,
    TuiTextfieldControllerModule,
  ],
  templateUrl: './station-card.component.html',
  styleUrl: './station-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StationCardComponent implements OnInit {
  private readonly rideService = inject(RideService);
  private readonly alerts = inject(TuiAlertService);
  private readonly destroyRef = inject(DestroyRef);

  readonly store = inject(Store);
  readonly fb = inject(NonNullableFormBuilder);

  readonly stationMap = input.required<Map<number, string>>();
  readonly carriageMap = input.required<Map<string, string>>();
  readonly stationId = input.required<number>();
  readonly carriages = input.required<string[]>();
  readonly segment = input<Segment>();
  readonly departureTime = input<string | undefined>();
  readonly arrivalTime = input<string | undefined>();
  readonly isFirst = input<boolean>(false);
  readonly isLast = input<boolean>(false);
  readonly rideId = input.required<number>();
  readonly stationIndex = input.required<number>();

  isEditing = {
    time: false,
    price: false,
  };

  stationName = signal<string>('');
  carriagesName = signal<string[]>([]);

  segmentsFromStore = this.store.routeDetails().schedule.reduce;

  stationForm!: FormGroup;

  isFutureRide = signal<boolean>(false);

  ngOnInit(): void {
    this.stationName.set(
      this.stationMap().get(this.stationId()) || 'Unknown Station',
    );

    const departureTimeToDate = new Date(this.departureTime()!);

    const arrivalTimeToDate = new Date(this.arrivalTime()!);

    /**
     * Creates forms group config and dynamically assigns only the needed values to the form controls (for the first station only departure time, etc.).
     * Then creates stationForm group based on formGroupConfig
     */
    const formGroupConfig: Partial<{
      arrivalTime: FormControl;
      departureTime: FormControl;
      price: FormArray;
    }> = {
      price: this.createPriceFormArray(this.segment()?.price || {}),
    };

    if (this.isFirst()) {
      formGroupConfig.departureTime =
        this.createTimeFormControl(departureTimeToDate);
    } else if (this.isLast()) {
      formGroupConfig.arrivalTime =
        this.createTimeFormControl(arrivalTimeToDate);
    } else {
      formGroupConfig.departureTime =
        this.createTimeFormControl(departureTimeToDate);
      formGroupConfig.arrivalTime =
        this.createTimeFormControl(arrivalTimeToDate);
    }

    this.stationForm = this.fb.group(
      formGroupConfig as {
        arrivalTime?: FormControl;
        departureTime?: FormControl;
        price: FormArray;
      },
    );
  }

  createPriceFormArray(price: Price): FormArray {
    const priceFormGroups = Object.entries(price).map(([key, value]) =>
      this.fb.group({
        key,
        value: [value],
      }),
    );
    return this.fb.array(priceFormGroups);
  }

  getPrice(): FormArray {
    return this.stationForm.get('price') as FormArray;
  }

  toggleEdit(editName: EditNames): void {
    this.isEditing[editName] = !this.isEditing[editName];
  }

  onSaveClick(editName: EditNames): void {
    this.toggleEdit(editName);
    const segmentIndex = this.getSegmentIndex();
    const currentRide = this.store
      .routeDetails()
      .schedule.find((rideObj) => rideObj.rideId === this.rideId());
    const updatedSegments: Segment[] = currentRide
      ? [...currentRide.segments]
      : [];

    if (editName === 'time') {
      const departureTimeControl = this.stationForm.get('departureTime');
      const arrivalTimeControl = this.stationForm.get('arrivalTime');

      let combinedDepartureTime;

      let combinedArrivalTime;

      if (departureTimeControl && departureTimeControl instanceof FormControl) {
        combinedDepartureTime = combineTime(departureTimeControl);
      }

      if (arrivalTimeControl && arrivalTimeControl instanceof FormControl) {
        combinedArrivalTime = combineTime(arrivalTimeControl);
      }
      if (this.isFirst()) {
        updatedSegments[segmentIndex].time[0] = combinedDepartureTime || '';
      } else if (this.isLast()) {
        updatedSegments[segmentIndex].time[1] = combinedArrivalTime || '';
      } else {
        updatedSegments[segmentIndex].time[0] = combinedDepartureTime || '';
        updatedSegments[segmentIndex - 1].time[1] = combinedArrivalTime || '';
      }
    }

    if (editName === 'price') {
      const priceControls = this.stationForm.get('price');
      const newPrices: CarriagePrice[] = priceControls?.value;
      const transfromedPrices = newPrices.reduce(
        (acc, curr) => ({ ...acc, [curr.key]: curr.value }),
        {},
      );
      updatedSegments[segmentIndex].price = transfromedPrices;
    }

    this.store.updateRide(this.rideId(), updatedSegments);

    this.rideService
      .updateRide(this.store.routeDetails().id, this.rideId(), updatedSegments)
      .then((response) => {
        if (response.error) {
          this.alerts
            .open(
              `<h3>${response.error}</h3><p>• The arrival time at the current
               station must be later than the departure time from the previous station.
                <br> • The arrival time at the current station must be earlier than the
                 departure time from the current station. </p>`,
              {
                appearance: 'error',
                autoClose: 10000,
              },
            )
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe();
        }
      });
  }

  getCarriageName(carriageCode: string): string {
    return this.carriageMap().get(carriageCode) || 'Unknown Carriage Type';
  }

  getSegmentIndex(): number {
    const stationIndex = this.stationIndex();
    if (stationIndex === this.store.routeDetails.path().length - 1) {
      return stationIndex - 1;
    }
    return stationIndex;
  }

  /**
   * Returns form controls based on the station index(first, intermediate or last)
   * @param date
   * @returns
   */
  createTimeFormControl(date: Date): FormControl {
    const year = date.getFullYear();
    const month = date.getMonth();
    const day = date.getDate();
    const hours = date.getHours();
    const minutes = date.getMinutes().toString().padStart(2, '0');

    if (this.isFirst() && !this.isLast()) {
      return new FormControl(
        this.departureTime()
          ? [new TuiDay(year, month, day), new TuiTime(hours, +minutes)]
          : [new TuiDay(2024, 9, 2), new TuiTime(12, 0)],
      );
    }
    if (this.isLast() && !this.isFirst()) {
      return new FormControl(
        this.arrivalTime()
          ? [new TuiDay(year, month, day), new TuiTime(hours, +minutes)]
          : [new TuiDay(2024, 9, 2), new TuiTime(12, 30)],
      );
    }
    return new FormControl(
      this.departureTime() || this.arrivalTime()
        ? [new TuiDay(year, month, day), new TuiTime(hours, +minutes)]
        : [new TuiDay(2024, 9, 2), new TuiTime(12, 30)],
    );
  }
}
