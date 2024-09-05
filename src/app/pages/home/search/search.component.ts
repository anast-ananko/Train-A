import {
  ChangeDetectorRef,
  DestroyRef,
  ChangeDetectionStrategy,
  Component,
  OnInit,
} from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { from } from 'rxjs';
import {
  debounceTime,
  distinctUntilChanged,
  switchMap,
  skip,
} from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, ActivatedRoute } from '@angular/router';
import {
  NonNullableFormBuilder,
  FormControl,
  ReactiveFormsModule,
  Validators,
  FormsModule,
} from '@angular/forms';
import { TuiIcon, TuiTextfield, TuiError } from '@taiga-ui/core';
import {
  TuiChevron,
  TuiDataListWrapper,
  TuiFilterByInputPipe,
  TuiTooltip,
  TuiFieldErrorPipe,
  tuiCreateTimePeriods,
} from '@taiga-ui/kit';
import {
  TuiInputDateModule,
  // TuiTextfieldControllerModule,
  TuiInputTimeModule,
} from '@taiga-ui/legacy';

import { TuiDay, TuiTime } from '@taiga-ui/cdk';
import { HintComponent } from '../hint/hint.component';
import { SearchService } from './services/search.service';
import { SearchHintService } from '../../admin/stations/service/searchHint.service';
import { Suggestion } from '../../admin/stations/stations.model';

interface SearchForm {
  fromCity: FormControl<string>;
  toCity: FormControl<string>;
  travelDate: FormControl<TuiDay | null>;
  travelTime: FormControl<TuiTime | null>;
}

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [
    HintComponent,
    DatePipe,
    CommonModule,
    FormsModule,
    TuiInputDateModule,
    TuiInputTimeModule,
    // TuiTextfieldControllerModule,
    ReactiveFormsModule,
    // TuiButton,
    TuiTextfield,
    TuiIcon,
    TuiChevron,
    TuiDataListWrapper,
    TuiFilterByInputPipe,
    TuiTooltip,
    TuiError,
    TuiFieldErrorPipe,
  ],
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.scss'],
  providers: [DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SearchComponent implements OnInit {
  suggestions: Suggestion[] = [];
  hintList: string[] = [];
  filterHintList: string[] = [];
  private readonly nowDate = new Date();
  today = new TuiDay(
    this.nowDate.getFullYear(),
    this.nowDate.getMonth(),
    this.nowDate.getDate(),
  );

  protected timeItems1 = tuiCreateTimePeriods();

  searchForm = this.fb.group<SearchForm>({
    fromCity: this.fb.control('', Validators.required),
    toCity: this.fb.control('', Validators.required),
    travelDate: this.fb.control(null, Validators.required),
    travelTime: this.fb.control(null),
  });

  constructor(
    private readonly fb: NonNullableFormBuilder,
    private readonly datePipe: DatePipe,
    private readonly cdr: ChangeDetectorRef,
    private readonly searchService: SearchService,
    private readonly searchHintService: SearchHintService,
    private readonly destroyRef: DestroyRef,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
  ) {}

  calcFilterHintList(value: string, cName: 'fromCity' | 'toCity'): void {
    this.filterHintList = this.hintList.filter((city) =>
      city.toLowerCase().includes(value.toLowerCase()),
    );
    if (!value) setTimeout(() => this.searchForm.get(cName)?.markAsUntouched());
  }

  getHintListFromServer(): string[] {
    return this.suggestions.map((item) => item.name);
  }

  placeText(value: string): void {
    const { fromCity, toCity } = this.searchForm.controls;
    const emptyControl = [fromCity, toCity].find((val) => !val.value);
    if (emptyControl) {
      emptyControl.setValue(value);
      return;
    }
    // console.log(emptyControl);
    toCity.setValue(value);
  }

  ngOnInit(): void {
    this.searchHintService.hintSubject
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((hintData) => {
        this.hintList = hintData;
      });

    this.searchForm.controls.travelDate.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((selectedDate: TuiDay | null) => {
        this.updateTimeOptions(selectedDate);
        this.resetTravelTime();
      });

    const setSuggestions = (result: Suggestion[]): void => {
      try {
        this.suggestions = result;
        this.cdr.markForCheck();
      } catch {
        // do nothing
      }
    };

    this.searchForm.controls.fromCity.valueChanges
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        skip(1),
        debounceTime(300),
        distinctUntilChanged(),
        switchMap((query) =>
          from(this.searchHintService.getLocationPhoton(query)),
        ),
      )
      .subscribe((result) => setSuggestions(result));

    this.searchForm.controls.toCity.valueChanges
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        skip(1),
        debounceTime(300),
        distinctUntilChanged(),
        switchMap((query) =>
          from(this.searchHintService.getLocationPhoton(query)),
        ),
      )
      .subscribe((result) => setSuggestions(result));

    this.autoSubmit();
    // this.route.queryParams
    //   .pipe(takeUntilDestroyed(this.destroyRef))
    //   .subscribe((queryParams) => {

    //   });
  }

  autoSubmit(): void {
    const { queryParams } = this.route.snapshot;
    const fromCity = queryParams['from'];
    const toCity = queryParams['to'];
    if (fromCity && toCity) {
      this.searchForm.patchValue({
        fromCity,
        toCity,
      });
    }
    const { date } = queryParams;
    if (date) {
      const dateObj = new Date(Number(date));
      const tuidateObj = new TuiDay(
        dateObj.getFullYear(),
        dateObj.getMonth(),
        dateObj.getDate(),
      );
      this.searchForm.controls.travelDate.setValue(tuidateObj);
      if (queryParams['tm'] === 'true') {
        const tuitimeObj = new TuiTime(
          dateObj.getHours(),
          dateObj.getMinutes(),
        );
        this.searchForm.controls.travelTime.setValue(tuitimeObj);
      } else {
        this.searchForm.controls.travelTime.setValue(null);
      }
    }
    if (fromCity && toCity) {
      setTimeout(() => this.onSubmit(), 100);
    } else {
      const { controls } = this.searchForm;
      if (controls.fromCity.value) controls.fromCity.setValue('');
      if (controls.toCity.value) controls.toCity.setValue('');
      if (controls.travelDate.value) {
        controls.travelTime.setValue(null);
        controls.travelDate.setValue(null);
      }
    }
  }

  // Swap the values of "From" and "To" cities
  swapCities(): void {
    this.searchForm.patchValue({
      fromCity: this.searchForm.controls.toCity.value,
      toCity: this.searchForm.controls.fromCity.value,
    });
  }

  // Update available time options based on the selected date
  //----------------------------------------------------------------
  private updateTimeOptions(selectedDate: TuiDay | null): void {
    if (selectedDate && this.isToday(selectedDate)) {
      const currentTime =
        this.nowDate.getHours() * 60 + this.nowDate.getMinutes();
      this.timeItems1 = tuiCreateTimePeriods().filter((time) => {
        const timeInMinutes = time.hours * 60 + time.minutes;
        return timeInMinutes >= currentTime;
      });
    } else {
      this.timeItems1 = tuiCreateTimePeriods();
    }
  }

  private resetTravelTime(): void {
    this.searchForm.get('travelTime')?.reset();
  }

  private isToday(selectedDate: TuiDay): boolean {
    return (
      selectedDate.year === this.today.year &&
      selectedDate.month === this.today.month &&
      selectedDate.day === this.today.day
    );
  }

  get formattedDate(): string {
    const travelDate = this.searchForm.get('travelDate')?.value;
    if (travelDate) {
      const date = new Date(travelDate.year, travelDate.month, travelDate.day);
      return this.datePipe.transform(date, 'EE, MMMM d') || '';
    }
    return 'Choose a date';
  }

  onSubmit(): void {
    // this.searchService.clearSearchResults();
    this.searchService.setSearchResult(null);
    const formValue = this.searchForm.value;
    this.cdr.markForCheck();
    setTimeout(() => {
      const promises: Promise<Suggestion | undefined>[] = [];

      const pushPromise = (frmValue: string | undefined): void => {
        const baseCity = this.searchHintService.getLocation(frmValue);
        if (!baseCity && frmValue) {
          const fromCityPromise = this.searchHintService
            .getLocationArcgis(frmValue)
            .then((res1) => {
              const [city1] = res1;
              // if (!city1) {
              //   return this.searchHintService
              //     .getLocationArcgis(frmValue)
              //     .then((res2) => {
              //       const [city2] = res2;
              //       return city2;
              //     });
              // }
              return city1;
            });
          promises.push(fromCityPromise);
        } else {
          promises.push(Promise.resolve(baseCity));
        }
      };
      pushPromise(formValue.fromCity);
      pushPromise(formValue.toCity);

      Promise.all(promises)
        .then(([fromCity, toCity]) => {
          if (fromCity && toCity) {
            const { travelDate, travelTime } = formValue;
            const dateObj = travelDate
              ? new Date(
                  travelDate.year,
                  travelDate.month,
                  travelDate.day,
                  travelTime?.hours || new Date().getHours(),
                  travelTime?.minutes || new Date().getMinutes(),
                )
              : undefined;

            // const formattedTime = dateObj
            //   ? { time: dateObj.toUTCString() }
            //   : {};

            const formattedTime = dateObj ? { time: dateObj.getTime() } : {};

            const request = {
              fromLatitude: fromCity.lat,
              fromLongitude: fromCity.lng,
              toLatitude: toCity.lat,
              toLongitude: toCity.lng,
              ...formattedTime,
            };
            // console.log('>>', request);
            this.searchService.getSearchResults(request).then((result) => {
              if (result.data) {
                this.router.navigate(['/'], {
                  queryParams: {
                    from: fromCity.name,
                    to: toCity.name,
                    ...(dateObj
                      ? { date: dateObj.getTime(), tm: !!travelTime?.hours }
                      : {}),
                  },
                });
                console.log('Search Results:', result);
                this.searchService.setSearchResult({
                  responce: result.data,
                  date: dateObj || new Date(),
                });
              } else {
                this.searchService.setError();
              }
            });
            this.searchService.getCarriages().then((carriages) => {
              console.log('Carriage Results:', carriages);
            });
          } else {
            console.log('Nothing Results');
            this.searchService.setError();
          }
        })
        .catch((error) => {
          console.error('Error:', error);
          this.searchService.setError();
        });
    });
  }
}
