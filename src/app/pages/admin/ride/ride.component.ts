import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-ride',
  standalone: true,
  imports: [],
  templateUrl: './ride.component.html',
  styleUrl: './ride.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RideComponent {

}
