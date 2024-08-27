import { NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TuiIcon } from '@taiga-ui/core';

@Component({
  selector: 'app-route-card',
  standalone: true,
  imports: [TuiIcon, NgIf],
  templateUrl: './route-card.component.html',
  styleUrl: './route-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RouteCardComponent {
  id = input.required<number>();
  path = input.required<string[]>();
  carriages = input.required<string[]>();
}
