import {
  ChangeDetectionStrategy,
  Component,
  inject,
  ViewChild,
  TemplateRef,
  OnInit,
  OnDestroy,
  ChangeDetectorRef,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntil, Subject } from 'rxjs';
// import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TuiIcon, TuiDialogContext, TuiDialogService } from '@taiga-ui/core';
import { CommonModule, Location } from '@angular/common';
import type { PolymorpheusContent } from '@taiga-ui/polymorpheus';
import { CarriageDiagramComponent } from './carriage-diagram/carriage-diagram.component';
import { SearchService } from '../home/search/services/search.service';
import {
  RideDetailsResponse,
  SegmentDetails,
  Schedule,
  Carriage,
  // Route,
  SearchResponse,
  // CarriagesResponse,
} from '../home/search/search.models';
import { DetailService } from '../home/search/services/detail.service';
import {
  getFormattedTime,
  getFormattedDate,
  getDuration,
} from '../../shared/helpers/date-utils';

@Component({
  selector: 'app-trip',
  standalone: true,
  imports: [CarriageDiagramComponent, TuiIcon, CommonModule],
  templateUrl: './trip.component.html',
  styleUrl: './trip.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TripComponent implements OnInit, OnDestroy {
  private readonly dialogs = inject(TuiDialogService);
  @ViewChild('template', { static: true }) template!: TemplateRef<unknown>;
  rideDetails: RideDetailsResponse | null = null;
  fromStationId: number | null = null;
  toStationId: number | null = null;
  schedule: Schedule | null = null;
  segmentDetails: SegmentDetails | null = null;
  fromCity: string = '';
  toCity: string = '';
  searchResponse: SearchResponse | null = null;
  carriagesResults: Carriage[] = [];
  routeId: number | null = null;
  selectedCar: string | null = null;

  private readonly destroy$ = new Subject<void>();
  getFormattedTime = getFormattedTime;
  getFormattedDate = getFormattedDate;
  getDuration = getDuration;

  constructor(
    private readonly searchService: SearchService,
    private readonly route: ActivatedRoute,
    private readonly cdr: ChangeDetectorRef,
    private readonly router: Router,
    private readonly detailService: DetailService,
    private readonly location: Location,
  ) {}

  ngOnInit(): void {
    this.detailService.detailSubject
      .pipe(takeUntil(this.destroy$))
      .subscribe((details) => {
        this.segmentDetails = details;
        console.log('details', this.segmentDetails);
        this.cdr.markForCheck();
      });

    this.route.paramMap.pipe(takeUntil(this.destroy$)).subscribe((params) => {
      const rideId = Number(params.get('rideId'));
      const from = Number(this.route.snapshot.queryParamMap.get('from'));
      const to = Number(this.route.snapshot.queryParamMap.get('to'));
      const car = this.route.snapshot.queryParamMap.get('car');

      this.fromStationId = from || null;
      this.toStationId = to || null;
      this.selectedCar = car;

      if (rideId) {
        this.searchService.getRideDetails(rideId);
      } else {
        this.router.navigate(['/404']);
      }
    });
  }

  goBack(): void {
    this.location.back();
  }

  onSelectCar(car: string): void {
    this.selectedCar = car;
    this.cdr.markForCheck();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  showDialog(
    content: PolymorpheusContent<TuiDialogContext>,
    details: SegmentDetails,
  ): void {
    this.dialogs
      .open(content, {
        data: { stations: details.intermediateStations },
      })
      .subscribe();
  }
}

// const navigation = this.router.getCurrentNavigation();
// console.log(navigation);
// const state = navigation?.extras.state as { details: SegmentDetails };

// if (state && state.details) {
//   this.segmentDetails = state.details;
// }

// this.route.data.pipe(takeUntil(this.destroy$)).subscribe((data) => {
//   const state = this.router.getCurrentNavigation()?.extras.state as {
//     details: SegmentDetails;
//   };
//   if (state && state.details) {
//     this.segmentDetails = state.details;
//   }
//   console.log(this.segmentDetails);
// });
