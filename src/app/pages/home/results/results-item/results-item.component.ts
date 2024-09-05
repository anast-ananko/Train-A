import {
  ChangeDetectionStrategy,
  Component,
  Input,
  inject,
  ViewChild,
  TemplateRef,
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
} from '../../search/search.models';
import {
  getFormattedTime,
  getFormattedDate,
  getDuration,
} from '../../../../shared/helpers/date-utils';
import { getSegmentDetails } from '../../search/services/segment-details.utils';
// import { TrainObj } from '../../../trip/carriage.object';
// import { TrainObj } from '../../../trip/carriage.object';

@Component({
  selector: 'app-results-item',
  standalone: true,
  imports: [CommonModule, TuiIcon],
  templateUrl: './results-item.component.html',
  styleUrl: './results-item.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResultsItemComponent {
  private readonly dialogs = inject(TuiDialogService);
  @ViewChild('template', { static: true }) template!: TemplateRef<unknown>;
  @ViewChild('template', { static: true }) template!: TemplateRef<unknown>;

  @Input() route: Route | null = null;
  @Input() fromCity: string = '';
  @Input() toCity: string = '';
  @Input() fromStationId: number | null = null;
  @Input() toStationId: number | null = null;
  @Input() carriagesResults: Carriage[] = [];


  car: string | null = null;
  carriageNumber: number = 0;
  carClassName: string | null = null;
  carriageNumber: number = 0;
  carClassName: string | null = null;
  getFormattedTime = getFormattedTime;
  getFormattedDate = getFormattedDate;
  getDuration = getDuration;

  constructor(
    readonly detailService: DetailService,
    readonly router: Router,
  ) {}

  getSegmentDetails(schedule: Schedule): SegmentDetails | null {
    return getSegmentDetails(
      this.route,
      schedule,
      this.fromStationId!,
      this.toStationId!,
      this.carriagesResults,
      this.fromCity,
      this.toCity,
    );
  }

  selectCarAndNavigate(details: SegmentDetails, priceKey: string): void {
    this.car = priceKey;
    this.detailService.detailSubject.next(details);
    this.router.navigate(['/trip', details.rideId], {
      queryParams: {
        from: this.fromStationId,
        to: this.toStationId,
        car: priceKey,
      },
    });
  }
  // selectCar(car: string): void {
  //   this.car = car;
  // }

  // onClick(details: SegmentDetails): void {
  //   this.detailService.detailSubject.next(details);
  //   this.router.navigate(['/trip', details.rideId], {
  //     state: { details },
  //     queryParams: { from: this.fromStationId, to: this.toStationId },
  //   });
  // }
  // gotToDeteails(segmentDetails: SegmentDetails): void {
  //   // this.router.navigate(
  //   //   ['/trip', this.getSegmentDetails(this.route.schedule).rideId],
  //   //   {
  //   //     state: { segments: getSegmentDetails() },
  //   //   },
  //   // );
  // }

  protected showDialog(
    content: PolymorpheusContent<TuiDialogContext>,
    segmentDetails: SegmentDetails,
  ): void {
    this.dialogs
      .open(content, {
        data: { stations: segmentDetails.intermediateStations },
      })
      .subscribe();
    console.log('Intermediate Stations: ', segmentDetails.intermediateStations);
  }
}
// import {
//   ChangeDetectionStrategy,
//   Component,
//   Input,
//   inject,
//   ViewChild,
//   TemplateRef,
// } from '@angular/core';

// import { CommonModule } from '@angular/common';
// import { TuiIcon, TuiDialogContext, TuiDialogService } from '@taiga-ui/core';
// import type { PolymorpheusContent } from '@taiga-ui/polymorpheus';
// import { RouterLink } from '@angular/router';
// import {
//   Route,
//   Carriage,
//   Schedule,
//   SegmentDetails,
// } from '../../search/search.models';
// import {
//   getFormattedTime,
//   getFormattedDate,
//   getDuration,
// } from '../../search/services/date-utils';

// @Component({
//   selector: 'app-results-item',
//   standalone: true,
//   imports: [CommonModule, TuiIcon, RouterLink],
//   templateUrl: './results-item.component.html',
//   styleUrl: './results-item.component.scss',
//   changeDetection: ChangeDetectionStrategy.OnPush,
// })
// export class ResultsItemComponent {
//   private readonly dialogs = inject(TuiDialogService);
//   @ViewChild('template', { static: true }) template!: TemplateRef<unknown>;

//   @Input() route: Route | null = null;
//   // @Input() schedule: Schedule | null = null;
//   @Input() fromCity: string = '';
//   @Input() toCity: string = '';
//   @Input() fromStationId: number | null = null;
//   @Input() toStationId: number | null = null;
//   @Input() carriagesResults: Carriage[] = [];

//   getFormattedTime = getFormattedTime;
//   getFormattedDate = getFormattedDate;
//   getDuration = getDuration;

//   getSegmentDetails(schedule: Schedule): SegmentDetails | null {
//     if (!this.route || !this.route.path || !schedule.segments) {
//       return null;
//     }

//     const fromIndex = this.route.path.indexOf(this.fromStationId!);
//     const toIndex = this.route.path.indexOf(this.toStationId!);

//     if (fromIndex === -1 || toIndex === -1 || fromIndex >= toIndex) {
//       return null;
//     }

//     const firstSegment = schedule.segments[fromIndex];
//     const lastSegment = schedule.segments[toIndex - 1];

//     if (firstSegment && lastSegment) {
//       const startTime = firstSegment.time[0];
//       const endTime = lastSegment.time[1];

//       const totalPrices = Object.keys(firstSegment.price).reduce(
//         (acc, carriageType) => {
//           acc[carriageType] = schedule.segments
//             .slice(fromIndex, toIndex)
//             .reduce((total, segment) => {
//               return total + (segment.price[carriageType] || 0);
//             }, 0);
//           return acc;
//         },
//         {} as { [key: string]: number },
//       );

//       const availableSeats = this.carriagesResults.map((carriage) => {
//         const totalSeats =
//           carriage.rows * (carriage.leftSeats + carriage.rightSeats);
//         const occupiedSeatsSet = new Set<number>();

//         schedule.segments.slice(fromIndex, toIndex).forEach((segment) => {
//           segment.occupiedSeats.forEach((seat) => {
//             occupiedSeatsSet.add(seat);
//           });
//         });

//         const occupiedSeats = occupiedSeatsSet.size;
//         return {
//           carriageName: carriage.name,
//           availableSeats: totalSeats - occupiedSeats,
//         };
//       });

//       const intermediateStations = [
//         {
//           stationName: this.fromCity,
//           departureTime: startTime,
//         },
//         ...schedule.segments
//           .slice(fromIndex, toIndex - 1)
//           .map((segment, index, array) => ({
//             stationName: `City ${this.route?.path[fromIndex + index + 1]}`,
//             arrivalTime: segment.time[1],
//             departureTime: array[index + 1]
//               ? array[index + 1].time[0]
//               : segment.time[1],
//           })),
//         {
//           stationName: this.toCity,
//           arrivalTime: endTime,
//         },
//       ];

//       return {
//         startTime,
//         endTime,
//         totalPrices,
//         availableSeats,
//         rideId: schedule.rideId,
//         intermediateStations,
//       };
//     }

//     return null;
//   }

//   protected showDialog(
//     content: PolymorpheusContent<TuiDialogContext>,
//     segmentDetails: SegmentDetails,
//   ): void {
//     this.dialogs
//       .open(content, {
//         data: { stations: segmentDetails.intermediateStations },
//       })
//       .subscribe();
//     console.log('Intermediate Stations: ', segmentDetails.intermediateStations);
//   }
// }
    console.log('Intermediate Stations: ', segmentDetails.intermediateStations);
  }
}
// import {
//   ChangeDetectionStrategy,
//   Component,
//   Input,
//   inject,
//   ViewChild,
//   TemplateRef,
// } from '@angular/core';

// import { CommonModule } from '@angular/common';
// import { TuiIcon, TuiDialogContext, TuiDialogService } from '@taiga-ui/core';
// import type { PolymorpheusContent } from '@taiga-ui/polymorpheus';
// import { RouterLink } from '@angular/router';
// import {
//   Route,
//   Carriage,
//   Schedule,
//   SegmentDetails,
// } from '../../search/search.models';
// import {
//   getFormattedTime,
//   getFormattedDate,
//   getDuration,
// } from '../../search/services/date-utils';

// @Component({
//   selector: 'app-results-item',
//   standalone: true,
//   imports: [CommonModule, TuiIcon, RouterLink],
//   templateUrl: './results-item.component.html',
//   styleUrl: './results-item.component.scss',
//   changeDetection: ChangeDetectionStrategy.OnPush,
// })
// export class ResultsItemComponent {
//   private readonly dialogs = inject(TuiDialogService);
//   @ViewChild('template', { static: true }) template!: TemplateRef<unknown>;

//   @Input() route: Route | null = null;
//   // @Input() schedule: Schedule | null = null;
//   @Input() fromCity: string = '';
//   @Input() toCity: string = '';
//   @Input() fromStationId: number | null = null;
//   @Input() toStationId: number | null = null;
//   @Input() carriagesResults: Carriage[] = [];

//   getFormattedTime = getFormattedTime;
//   getFormattedDate = getFormattedDate;
//   getDuration = getDuration;

//   getSegmentDetails(schedule: Schedule): SegmentDetails | null {
//     if (!this.route || !this.route.path || !schedule.segments) {
//       return null;
//     }

//     const fromIndex = this.route.path.indexOf(this.fromStationId!);
//     const toIndex = this.route.path.indexOf(this.toStationId!);

//     if (fromIndex === -1 || toIndex === -1 || fromIndex >= toIndex) {
//       return null;
//     }

//     const firstSegment = schedule.segments[fromIndex];
//     const lastSegment = schedule.segments[toIndex - 1];

//     if (firstSegment && lastSegment) {
//       const startTime = firstSegment.time[0];
//       const endTime = lastSegment.time[1];

//       const totalPrices = Object.keys(firstSegment.price).reduce(
//         (acc, carriageType) => {
//           acc[carriageType] = schedule.segments
//             .slice(fromIndex, toIndex)
//             .reduce((total, segment) => {
//               return total + (segment.price[carriageType] || 0);
//             }, 0);
//           return acc;
//         },
//         {} as { [key: string]: number },
//       );

//       const availableSeats = this.carriagesResults.map((carriage) => {
//         const totalSeats =
//           carriage.rows * (carriage.leftSeats + carriage.rightSeats);
//         const occupiedSeatsSet = new Set<number>();

//         schedule.segments.slice(fromIndex, toIndex).forEach((segment) => {
//           segment.occupiedSeats.forEach((seat) => {
//             occupiedSeatsSet.add(seat);
//           });
//         });

//         const occupiedSeats = occupiedSeatsSet.size;
//         return {
//           carriageName: carriage.name,
//           availableSeats: totalSeats - occupiedSeats,
//         };
//       });

//       const intermediateStations = [
//         {
//           stationName: this.fromCity,
//           departureTime: startTime,
//         },
//         ...schedule.segments
//           .slice(fromIndex, toIndex - 1)
//           .map((segment, index, array) => ({
//             stationName: `City ${this.route?.path[fromIndex + index + 1]}`,
//             arrivalTime: segment.time[1],
//             departureTime: array[index + 1]
//               ? array[index + 1].time[0]
//               : segment.time[1],
//           })),
//         {
//           stationName: this.toCity,
//           arrivalTime: endTime,
//         },
//       ];

//       return {
//         startTime,
//         endTime,
//         totalPrices,
//         availableSeats,
//         rideId: schedule.rideId,
//         intermediateStations,
//       };
//     }

//     return null;
//   }

//   protected showDialog(
//     content: PolymorpheusContent<TuiDialogContext>,
//     segmentDetails: SegmentDetails,
//   ): void {
//     this.dialogs
//       .open(content, {
//         data: { stations: segmentDetails.intermediateStations },
//       })
//       .subscribe();
//     console.log('Intermediate Stations: ', segmentDetails.intermediateStations);
//   }
// }
