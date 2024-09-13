import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { TuiIcon } from '@taiga-ui/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-route-card',
  standalone: true,
  imports: [TuiIcon, RouterLink],
  templateUrl: './route-card.component.html',
  styleUrl: './route-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RouteCardComponent {
  id = input.required<number>();
  path = input.required<string[]>();
  carriages = input.required<string[]>();

  deleteRoute = output<number>();
  selectRoute = output<number>();

  onDelete(): void {
    this.deleteRoute.emit(this.id());
  }

  setId(): void {
    this.selectRoute.emit(this.id());
  }
}
