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
  searchResponse?: SearchResponse | null;
  carriagesResponse: Carriage[] | null = null;

  constructor(
    private readonly searchService: SearchService,
    private readonly cdr: ChangeDetectorRef,
    private readonly destroyRef: DestroyRef,
    private readonly route: ActivatedRoute,
  ) {
    this.searchService.searchResults$
      .pipe(takeUntilDestroyed())
      .subscribe((searchResult) => {
        this.searchResponse = searchResult;
        this.routes = searchResult?.routes || [];
        this.setAvailableDates();
        this.cdr.markForCheck();
      });

    this.searchService.carriagesResults$
      .pipe(takeUntilDestroyed())
      .subscribe((carriagesResult) => {
        this.carriagesResponse = carriagesResult;
        this.cdr.markForCheck();
      });
  }

  ngOnInit(): void {
    this.route.queryParams
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((queryParams) => {
        const { from, to } = queryParams;
        if (!from && !to) {
          this.routes = [];
          this.searchResponse = null;
          setTimeout(() => this.cdr.markForCheck());
        }
      });
  }

  setAvailableDates(): void {
    const uniqueDateNumbers = new Set<number>();
    const uniqueDatesWithTime: Date[] = [];

    this.routes.forEach((route) => {
      route.schedule.forEach((schedule) => {
        const fromStationId = this.searchResponse?.from?.stationId;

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
    // console.log('Selected Date:', selectedDate.toISOString());
    const selectedDateNumber = new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth(),
      selectedDate.getDate(),
    ).getTime();

    const fromStationId = this.searchResponse?.from?.stationId;
    this.filteredRoutes = this.routes
      .map((route) => {
        const fromIndex = route.path.indexOf(fromStationId!);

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
      })
      .filter((route) => route.schedule.length > 0);

    console.log('Filtered Routes:', this.filteredRoutes.length);
    this.cdr.markForCheck();
  }

  // saveSearchResults(): void {
  //   const searchResults = {
  //     routes: this.routes,
  //     searchResponse: this.searchResponse,
  //     availableDates: this.availableDates,
  //   };
  //   localStorage.setItem('searchResults', JSON.stringify(searchResults));
  // }

  // loadSearchResults(): void {
  //   const savedResults = localStorage.getItem('searchResults');
  //   if (savedResults) {
  //     const searchResults = JSON.parse(savedResults);
  //     this.routes = searchResults.routes;
  //     this.searchResponse = searchResults.searchResponse;
  //     this.availableDates = searchResults.availableDates;
  //   }
  // }
}
