import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  Input,
  OnChanges,
} from '@angular/core';
import { TuiIcon } from '@taiga-ui/core';
import { Seat, Row } from './carriage-diagram.component.models';
import { Carriage } from '../../home/search/search.models';

// const TOTAL_ROWS_SECOND_CLASS = 16;
// const TOTAL_ROWS_FIRST_CLASS = 14;
// const LEFT_SEATS_SECOND_CLASS = 2;
// const RIGHT_SEATS_SECOND_CLASS = 3;
// const LEFT_SEATS_FIRST_CLASS = 2;
// const RIGHT_SEATS_FIRST_CLASS = 2;
const FORWARD_ROWS_END = 6;
const OPPOSITE_ROWS_START = 6;
const OPPOSITE_ROWS_END = 10;

@Component({
  selector: 'app-carriage-diagram',
  standalone: true,
  imports: [CommonModule, TuiIcon],
  templateUrl: './carriage-diagram.component.html',
  styleUrls: ['./carriage-diagram.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CarriageDiagramComponent implements OnChanges {
  @Input() carriage: Carriage | null = null;
  @Input() occupiedSeats: number[] = [];
  @Input() carriageName: string = '';
  // @Input() carriageNumber: number = 0;

  selectedSeats: Seat[] = [];
  rows: Row[] = [];

  ngOnChanges(): void {
    if (this.carriage) {
      this.initializeSeats();
    }
  }

  initializeSeats(): void {
    const totalRows = this.carriage!.rows;
    const leftSeatsCount = this.carriage!.leftSeats;
    const rightSeatsCount = this.carriage!.rightSeats;
    const seatsPerRow = leftSeatsCount + rightSeatsCount;

    this.rows = [];

    for (let i = 0; i < totalRows; i++) {
      const leftSeats: Seat[] = [];
      const rightSeats: Seat[] = [];
      let direction: 'forward' | 'backward';

      if (i < FORWARD_ROWS_END) {
        direction = 'forward';
      } else if (i >= OPPOSITE_ROWS_START && i <= OPPOSITE_ROWS_END) {
        direction = i % 2 === 0 ? 'forward' : 'backward';
      } else {
        direction = 'backward';
      }

      for (let j = 0; j < leftSeatsCount; j++) {
        const seatNumber = i * seatsPerRow + j + 1;
        leftSeats.push({
          number: seatNumber,
          active: false,
          sold: this.occupiedSeats.includes(seatNumber),
          direction,
        });
      }

      for (let j = 0; j < rightSeatsCount; j++) {
        const seatNumber = i * seatsPerRow + j + leftSeatsCount + 1;
        rightSeats.push({
          number: seatNumber,
          active: false,
          sold: this.occupiedSeats.includes(seatNumber),
          direction,
        });
      }

      this.rows.push({ left: leftSeats, right: rightSeats });
    }
  }

  selectSeat(
    rowIndex: number,
    seatIndex: number,
    side: 'left' | 'right',
  ): void {
    const seat = this.rows[rowIndex][side][seatIndex];
    if (!seat.sold) {
      this.rows.forEach((row) => {
        row.left.forEach((s) => {
          s.active = false;
        });
        row.right.forEach((s) => {
          s.active = false;
        });
      });

      seat.active = true;
      this.selectedSeats = [seat];
    }
    console.log(this.selectedSeats);
  }
}
