import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  Input,
  OnChanges,
  EventEmitter,
  Output,
} from '@angular/core';
import { TuiIcon } from '@taiga-ui/core';
import { Seat, Row } from './carriage-diagram.component.models';
import { CarriageObj } from '../carriage.object';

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
  @Input() carriageObj!: CarriageObj;
  @Input() clearSeats!: boolean;
  @Output() selectedSeat = new EventEmitter<CarriageObj | undefined>();
  selectedSeats: Seat[] = [];
  rows: Row[] = [];
  private disablrInit = false;

  ngOnChanges(): void {
    if (this.carriageObj && !this.disablrInit) this.initializeSeats();
  }

  initializeSeats(): void {
    const totalRows = this.carriageObj!.rows;
    const leftSeatsCount = this.carriageObj!.leftSeats;
    const rightSeatsCount = this.carriageObj!.rightSeats;
    const seatsPerRow = leftSeatsCount + rightSeatsCount;

    this.rows = [];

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
          sold: this.carriageObj.getSeatsOccupiedNumbers().includes(seatNumber),
          direction,
        });
      }

      for (let j = 0; j < rightSeatsCount; j++) {
        const seatNumber = i * seatsPerRow + j + leftSeatsCount + 1;
        rightSeats.push({
          number: seatNumber,
          active: false,
          sold: this.carriageObj.getSeatsOccupiedNumbers().includes(seatNumber),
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
    this.disablrInit = true;
    this.clearSeats = false;
    if (!seat.sold) {
      const { active } = seat;
      this.rows.forEach((row) => {
        row.left.forEach((s) => {
          s.active = false;
        });
        row.right.forEach((s) => {
          s.active = false;
        });
      });

      seat.active = !active;
      this.selectedSeats = seat.active ? [seat] : [];
    }
    if (seat.active) {
      this.carriageObj.selectedSeat = this.selectedSeats[0].number;
      this.selectedSeat.emit(this.carriageObj);
    } else {
      this.selectedSeat.emit(undefined);
    }
    setTimeout(() => {
      this.disablrInit = false;
    }, 200);
    // console.log(this.selectedSeats);
  }
}
