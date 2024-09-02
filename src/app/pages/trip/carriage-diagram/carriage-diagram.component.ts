import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TuiIcon } from '@taiga-ui/core';
import { Seat, Row } from './carriage-diagram.component.models';

const TOTAL_ROWS_SECOND_CLASS = 16;
const TOTAL_ROWS_FIRST_CLASS = 14;
const LEFT_SEATS_SECOND_CLASS = 2;
const RIGHT_SEATS_SECOND_CLASS = 3;
const LEFT_SEATS_FIRST_CLASS = 2;
const RIGHT_SEATS_FIRST_CLASS = 2;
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
export class CarriageDiagramComponent {
  rows: Row[] = [];
  soldSeats: number[] = [3, 7, 12, 15]; // for example
  selectedSeats: Seat[] = [];
  classType: 'first' | 'second' = 'second';

  constructor() {
    this.initializeSeats();
  }

  initializeSeats(): void {
    const totalRows =
      this.classType === 'first'
        ? TOTAL_ROWS_FIRST_CLASS
        : TOTAL_ROWS_SECOND_CLASS;
    const leftSeatsCount =
      this.classType === 'first'
        ? LEFT_SEATS_FIRST_CLASS
        : LEFT_SEATS_SECOND_CLASS;
    const rightSeatsCount =
      this.classType === 'first'
        ? RIGHT_SEATS_FIRST_CLASS
        : RIGHT_SEATS_SECOND_CLASS;
    const seatsPerRow = leftSeatsCount + rightSeatsCount;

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
          sold: this.soldSeats.includes(seatNumber),
          direction,
        });
      }
      for (let j = 0; j < rightSeatsCount; j++) {
        const seatNumber = i * seatsPerRow + j + leftSeatsCount + 1;
        rightSeats.push({
          number: seatNumber,
          active: false,
          sold: this.soldSeats.includes(seatNumber),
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
      seat.active = !seat.active;
      if (seat.active) {
        this.selectedSeats.push(seat);
      } else {
        this.selectedSeats = this.selectedSeats.filter(
          (s) => s.number !== seat.number,
        );
      }
    }
    console.log(this.selectedSeats);
  }
}
