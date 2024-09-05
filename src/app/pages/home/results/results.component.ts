import {
  ChangeDetectionStrategy,
  Component,
  ChangeDetectorRef,
  DestroyRef,
  OnInit,
} from '@angular/core';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { TuiIcon } from '@taiga-ui/core';
import { ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ResultsItemComponent } from './results-item/results-item.component';
import { SearchService } from '../search/services/search.service';
import {
  Route,
  SearchResponse,
  // CarriagesResponse,
  Carriage,
} from '../search/search.models';
import { DateFilterComponent } from './date-filter/date-filter.component';

@Component({
  selector: 'app-results',
  standalone: true,
  imports: [
    ResultsItemComponent,
    CommonModule,
    DateFilterComponent,
    TuiIcon,
    NgOptimizedImage,
  ],
  templateUrl: './results.component.html',
  styleUrl: './results.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResultsComponent implements OnInit {
  routes: Route[] = [];
  filteredRoutes: Route[] = [];
  availableDates: Date[] = [];
  selectedDate: Date | null = null;
  searchResponse: SearchResponse | null | false = false;
  carriagesResponse: Carriage[] | null = null;
  noErrors = true;

  constructor(
    private readonly searchService: SearchService,
    private readonly cdr: ChangeDetectorRef,
    private readonly destroyRef: DestroyRef,
    private readonly route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    this.searchService.errors$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => {
        // console.log('noErrors = ', value);
        this.noErrors = value;
        if (!value) this.reset();
      });

    this.searchService.resultSearch$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((searchResult) => {
        this.noErrors = true;
        if (searchResult) {
          this.selectedDate = searchResult.date;
          this.searchResponse = searchResult.responce;
          this.routes = this.searchResponse.routes.slice();
          this.onDateSelected(searchResult.date);
          this.setAvailableDates();
          setTimeout(() => this.cdr.markForCheck());
        } else {
          this.reset();
        }
      });

    this.searchService.carriagesResults$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((carriagesResult) => {
        this.carriagesResponse = carriagesResult;
        // this.cdr.markForCheck();
      });

    this.route.queryParams
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((queryParams) => {
        const { from, to, date } = queryParams;
        if (!from && !to && !date) this.reset();
      });
  }

  reset(): void {
    this.searchResponse = null;
    this.selectedDate = null;
    this.routes = [];
    setTimeout(() => this.cdr.markForCheck());
    // this.noErrors = true;
  }

  setAvailableDates(): void {
    const uniqueDateNumbers = new Set<number>();
    const uniqueDatesWithTime: Date[] = [];

    this.routes.forEach((route) => {
      route.schedule.forEach((schedule) => {
        if (this.searchResponse) {
          const fromStationId = this.searchResponse.from.stationId;

          const fromIndex = route.path.indexOf(fromStationId!);

          if (fromIndex !== -1) {
            const firstSegment = schedule.segments[fromIndex];
            if (firstSegment) {
              const localDate = new Date(firstSegment.time[0]);
              // console.log('Local Date:', localDate);

              const dateWithoutTimeNumber = new Date(
                localDate.getFullYear(),
                localDate.getMonth(),
                localDate.getDate(),
              ).getTime();
              // console.log('Date Without Time Number:', dateWithoutTimeNumber);

              if (!uniqueDateNumbers.has(dateWithoutTimeNumber)) {
                uniqueDateNumbers.add(dateWithoutTimeNumber);
                uniqueDatesWithTime.push(localDate);
                // console.log('Unique Dates:', uniqueDateNumbers);
              }
            }
          }
        }
      });
    });

    this.availableDates = uniqueDatesWithTime
      .map(
        (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()),
      )
      .sort((a, b) => a.getTime() - b.getTime());

    this.cdr.markForCheck();
  }

  onDateSelected(selectedDate: Date): void {
    const selectedDateNumber = new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth(),
      selectedDate.getDate(),
    ).getTime();

    if (this.searchResponse) {
      const fromStationId = this.searchResponse.from.stationId;
      this.filteredRoutes = this.routes.map((route) => {
        const fromIndex = route.path.indexOf(fromStationId);

        if (fromIndex > -1) {
          const filteredSchedules = route.schedule.filter((schedule) => {
            const firstSegment = schedule.segments[fromIndex];
            if (firstSegment) {
              const startTime = new Date(firstSegment.time[0]);
              const startTimeNumber = new Date(
                startTime.getFullYear(),
                startTime.getMonth(),
                startTime.getDate(),
              ).getTime();
              return startTimeNumber === selectedDateNumber;
            }
            return false;
          });

          return { ...route, schedule: filteredSchedules };
        }
        return route;
      });
      // .filter((route) => route.schedule.length > 0);
    }
    this.cdr.markForCheck();
  }
}
