import { CommonModule, DatePipe } from '@angular/common';
import {
  ChangeDetectorRef,
  ChangeDetectionStrategy,
  Component,
} from '@angular/core';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  NonNullableFormBuilder,
  FormGroup,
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
// import { TrainSearchResponse, TrainSearchRequest } from './search.models';
import { CoordinatesService } from './services/coorninates.service';
import { Suggestion } from './services/osm.response.parser';
import { SearchService } from './services/search.service';

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [
    DatePipe,
    CommonModule,
    FormsModule,
    TuiInputDateModule,
    TuiInputTimeModule,
    // TuiTextfieldControllerModule,
    ReactiveFormsModule,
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
export class SearchComponent {
  searchForm: FormGroup;
  filteredFromCities: string[] = [];
  filteredToCities: string[] = [];
  osmKomootFromObjs: Suggestion[] = [];
  osmKomootToObjs: Suggestion[] = [];
  osmKomootFromNames = (): string[] =>
    this.osmKomootFromObjs.map((item) => item.name);

  osmKomootToNames = (): string[] =>
    this.osmKomootToObjs.map((item) => item.name);

  private readonly nowDate = new Date();
  today = new TuiDay(
    this.nowDate.getFullYear(),
    this.nowDate.getMonth(),
    this.nowDate.getDate(),
  );

  protected timeItems1 = tuiCreateTimePeriods();

  constructor(
    private readonly fb: NonNullableFormBuilder,
    private readonly datePipe: DatePipe,
    private readonly coordinatesService: CoordinatesService,
    private readonly cdr: ChangeDetectorRef,
    private readonly searchService: SearchService,
  ) {
    this.searchForm = this.fb.group({
      fromCity: ['', Validators.required],
      toCity: ['', Validators.required],
      travelDate: this.fb.control<TuiDay | null>(null, Validators.required),
      travelTime: this.fb.control<TuiTime | null>(null),
    });

    this.searchForm
      .get('travelDate')
      ?.valueChanges.pipe(takeUntilDestroyed())
      .subscribe((selectedDate: TuiDay | null) => {
        this.updateTimeOptions(selectedDate);
        this.resetTravelTime();
      });

    this.initCityAutocomplete();
  }

  // Handle "From" city input with debounce
  private initCityAutocomplete(): void {
    this.searchForm
      .get('fromCity')
      ?.valueChanges.pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap((query) =>
          this.coordinatesService.searchCity(query as string),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((result) => {
        try {
          this.osmKomootFromObjs = result as Suggestion[];
          this.cdr.markForCheck();
        } catch {
          // do nothing
        }
        console.log(result);
      });

    // Handle "To" city input with debounce
    this.searchForm
      .get('toCity')
      ?.valueChanges.pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap((query) =>
          this.coordinatesService.searchCity(query as string),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((result) => {
        try {
          this.osmKomootToObjs = result as Suggestion[];
          this.cdr.markForCheck();
        } catch {
          // do nothing
        }
        console.log(result);
      });
  }

  onFromCityInput(event: Event): void {
    const inputElement = event.target as HTMLInputElement;
    const query = inputElement.value;
    this.searchForm.patchValue({ fromCity: query });
  }

  onToCityInput(event: Event): void {
    const inputElement = event.target as HTMLInputElement;
    const query = inputElement.value;
    this.searchForm.patchValue({ toCity: query });
  }

  // Swap the values of "From" and "To" cities
  swapCities(): void {
    const fromCity = this.searchForm.get('fromCity')?.value;
    const toCity = this.searchForm.get('toCity')?.value;

    this.searchForm.patchValue({
      fromCity: toCity,
      toCity: fromCity,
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
    const formValue = this.searchForm.value;

    const fromTemp = [73.64626152968768, -8.595388294039594];
    const toTemp = [73.16609124158211, 172.79673271018657];
    const { travelDate } = formValue;
    const { travelTime } = formValue;
    const dateObj = travelDate
      ? new Date(
          travelDate.year,
          travelDate.month,
          travelDate.day,
          travelTime?.hours || 0,
          travelTime?.minutes || 0,
        )
      : undefined;

    const formattedTime = dateObj ? dateObj.toISOString() : undefined;
    const request = {
      fromLatitude: fromTemp[0],
      fromLongitude: fromTemp[1],
      toLatitude: toTemp[0],
      toLongitude: toTemp[1],
      // fromLatitude: SearchComponent.getLatitude(
      //   formValue.fromCity,
      //   this.osmKomootFromObjs,
      // ),
      // fromLongitude: SearchComponent.getLongitude(
      //   formValue.fromCity,
      //   this.osmKomootFromObjs,
      // ),
      // toLatitude: SearchComponent.getLatitude(
      //   formValue.toCity,
      //   this.osmKomootToObjs,
      // ),
      // toLongitude: SearchComponent.getLongitude(
      //   formValue.toCity,
      //   this.osmKomootToObjs,
      // ),
      time: formattedTime,
    };

    console.log('>>>>>request', request);

    this.searchService.getSearchResults(request).then((result) => {
      console.log('Search Results:', result);
    });

    this.searchService.getCarriages().then((carriages) => {
      console.log('Carriage Results:', carriages);
    });
  }

  private static getLatitude(city: string, suggestions: Suggestion[]): number {
    const suggestion = suggestions.find((item) => item.name === city);
    return suggestion ? suggestion.coordinates[1] : 0;
  }

  private static getLongitude(city: string, suggestions: Suggestion[]): number {
    const suggestion = suggestions.find((item) => item.name === city);
    return suggestion ? suggestion.coordinates[0] : 0;
  }
}
