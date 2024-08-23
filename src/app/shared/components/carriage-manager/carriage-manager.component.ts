import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TuiIcon } from '@taiga-ui/core/components/icon';

@Component({
  selector: 'app-carriage-manager',
  standalone: true,
  imports: [TuiIcon],
  templateUrl: './carriage-manager.component.html',
  styleUrl: './carriage-manager.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CarriageManagerComponent {
  code = input.required<string>();
  name = input.required<string>();
  rows = input.required<number>();
  leftSeats = input.required<number>();
  rightSeats = input.required<number>();

  get rowArray(): number[] {
    return Array.from({ length: this.rows() }, (_, index) => index);
  }

  get leftSeatsArray(): number[] {
    return Array.from({ length: this.leftSeats() }, (_, index) => index);
  }

  get rightSeatsArray(): number[] {
    return Array.from({ length: this.rightSeats() }, (_, index) => index);
  }
}
