import {
  ChangeDetectionStrategy,
  Component,
  Input,
  Output,
  EventEmitter,
  ChangeDetectorRef,
  // OnInit,
  OnChanges,
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { TuiIcon } from '@taiga-ui/core';
import {
  getFormattedTime,
  getFormattedDate,
  getDuration,
} from '../../../../shared/helpers/date-utils';
import { Route } from '../../search/search.models';

@Component({
  selector: 'app-date-filter',
  standalone: true,
  imports: [CommonModule, TuiIcon],
  templateUrl: './date-filter.component.html',
  styleUrl: './date-filter.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DateFilterComponent implements OnChanges {
  @Input() dates: Date[] = [];
  @Output() dateSelected = new EventEmitter<Date>();

  @Input() route: Route | null = null;

  currentIndex = 0;
  visibleItems = 4;
  selectedIndex: number | null = null;

  getFormattedTime = getFormattedTime;
  getFormattedDate = getFormattedDate;
  getDuration = getDuration;

  constructor(private readonly cdr: ChangeDetectorRef) {}

  ngOnChanges(): void {
    if (this.dates.length > 0) {
      this.selectDate(this.dates[0]);
      this.currentIndex = 0;
    }

    this.adjustVisibleItems();
    this.cdr.markForCheck();
  }

  adjustVisibleItems(): void {
    if (window.innerWidth <= 500) {
      this.visibleItems = 3;
    } else {
      this.visibleItems = 4;
    }
    this.cdr.markForCheck();
  }

  selectDate(date: Date, index = 0): void {
    // console.log('Date Selected in DateFilterComponent:', date);
    this.dateSelected.emit(date);
    this.selectedIndex = index;
  }

  scrollLeft(): void {
    if (this.currentIndex > 0) {
      this.currentIndex -= 2;
    }
  }

  scrollRight(): void {
    if (this.currentIndex < this.dates.length - this.visibleItems) {
      this.currentIndex += 2;
    }
  }

  toggleActive(index: number): void {
    this.cdr.markForCheck();
    this.selectedIndex = index;
  }

  isLeftArrowDisabled(): boolean {
    return this.currentIndex === 0;
  }

  isRightArrowDisabled(): boolean {
    return this.currentIndex >= this.dates.length - this.visibleItems;
  }
}
