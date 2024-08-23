import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TuiInputModule } from '@taiga-ui/legacy';
import { toSignal } from '@angular/core/rxjs-interop';
import { Carriage } from '../../../shared/models/carriage';
import { CarriagesService } from '../../../core/services/carriages/carriages.service';
import { CarriageManagerComponent } from '../../../shared/components/carriage-manager/carriage-manager.component';

@Component({
  selector: 'app-carriages',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TuiInputModule,
    CarriageManagerComponent,
  ],
  templateUrl: './carriages.component.html',
  styleUrl: './carriages.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CarriagesComponent {
  carriages: Signal<Carriage[]>;

  constructor(private readonly carriageService: CarriagesService) {
    this.carriages = toSignal(this.carriageService.loadCarriages(), {
      initialValue: [],
    });
  }
}
