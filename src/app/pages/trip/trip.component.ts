import { ChangeDetectionStrategy, Component } from '@angular/core';

import { CarriageDiagramComponent } from '../../shared/components/carriage-diagram/carriage-diagram.component';

@Component({
  selector: 'app-trip',
  standalone: true,
  imports: [CarriageDiagramComponent],
  templateUrl: './trip.component.html',
  styleUrl: './trip.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TripComponent {}
