import {
  ChangeDetectionStrategy,
  Component,
  Input,
  inject,
  ViewChild,
  TemplateRef,
  OnInit,
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { TuiIcon, TuiDialogContext, TuiDialogService } from '@taiga-ui/core';
import type { PolymorpheusContent } from '@taiga-ui/polymorpheus';
import { Router } from '@angular/router';
// import { RouterLink } from '@angular/router';
import { DetailService } from '../../search/services/detail.service';
import {
  Route,
  Carriage,
  Schedule,
  SegmentDetails,
  StationResponse,
} from '../../search/search.models';
import {
  getFormattedTime,
  getFormattedDate,
  getDuration,
} from '../../../../shared/helpers/date-utils';
import { getSegmentDetails } from '../../search/services/segment-details.utils';
import { SearchService } from '../../search/services/search.service';
import { TrainObj, UniqueCarriage } from '../../../trip/carriage.object';

@Component({
  selector: 'app-results-item',
  standalone: true,
  imports: [CommonModule, TuiIcon],
  templateUrl: './results-item.component.html',
  styleUrl: './results-item.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResultsItemComponent implements OnInit {
  private readonly dialogs = inject(TuiDialogService);
  private readonly trains: TrainObj[] = [];
  @ViewChild('template', { static: false }) template!: TemplateRef<unknown>;
  @Input() scheduleIndex: number | null = null;
  @Input() route: Route | null = null;
  @Input() fromCity: string = '';
  @Input() toCity: string = '';
  @Input() fromStationId: number | null = null;
  @Input() toStationId: number | null = null;
  @Input() carriagesResults: Carriage[] = [];
  stations: StationResponse = [];

  car: string | null = null;
  carriageNumber: number = 0;
  carClassName: string | null = null;
  getFormattedTime = getFormattedTime;
  getFormattedDate = getFormattedDate;
  getDuration = getDuration;

  constructor(
    private readonly searchService: SearchService,
    readonly detailService: DetailService,
    readonly router: Router,
  ) {}

  ngOnInit(): void {
    this.calcTrains();
  }

  calcTrains(): void {
    if (!this.route || !this.fromStationId || !this.toStationId) return;

    const fromIndexInPath = this.route.path.indexOf(this.fromStationId);
    const toIndexInPath = this.route.path.indexOf(this.toStationId);

    this.route.schedule.forEach((schedule) => {
      const train = new TrainObj(this.route!.carriages, this.carriagesResults);
      train.rideId = schedule.rideId;
      const activeSegments = schedule.segments.slice(
        fromIndexInPath,
        toIndexInPath,
      );
      const occupiedSeatsTotal = [
        ...new Set(activeSegments.flatMap((segment) => segment.occupiedSeats)),
      ];
      train.carriages.forEach((carObj) =>
        carObj.setOccupiedSeats(occupiedSeatsTotal),
      );
      activeSegments.forEach((segment) => {
        Object.keys(segment.price).forEach((key) => {
          train.carTypes[key].price += segment.price[key];
        });
      });
      this.trains.push(train);
    });
  }

  trainStatistic(index: number): UniqueCarriage[] {
    return this.trains[index].getUniqueCarriages();
  }

  trainRideId(index: number): number | undefined {
    return this.trains[index]?.rideId;
  }

  getSegmentDetails(schedule: Schedule): SegmentDetails | null {
    return getSegmentDetails(
      this.route,
      schedule,
      this.fromStationId!,
      this.toStationId!,
      this.carriagesResults,
      this.fromCity,
      this.toCity,
      this.stations,
    );
  }

  navigateToTrip(carCode: string, index: number): void {
    this.router.navigate(['/trip', this.trainRideId(index)], {
      queryParams: {
        from: this.fromStationId,
        to: this.toStationId,
        car: carCode,
      },
    });
  }

  stationsRequest(schedule: Schedule): void {
    this.searchService.getStations().then((result) => {
      if (result.data) {
        this.stations = result.data;
      } else {
        console.error(result.error);
      }
      const segmentDetails = this.getSegmentDetails(schedule);
      if (segmentDetails) {
        setTimeout(() => {
          this.showDialog(this.template, segmentDetails);
        }, 100);
      }
    });
  }

  protected showDialog(
    content: PolymorpheusContent<TuiDialogContext>,
    segmentDetails: SegmentDetails,
  ): void {
    this.dialogs
      .open(content, {
        data: { stations: segmentDetails.intermediateStations },
      })
      .subscribe();
  }
}
