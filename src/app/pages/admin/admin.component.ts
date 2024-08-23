import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CarriagesComponent } from './carriages/carriages.component';
import { StationsComponent } from './stations/stations.component';
import { RoutesComponent } from './routes/routes.component';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [
    CarriagesComponent,
    StationsComponent,
    RoutesComponent,
    RouterModule,
  ],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminComponent {}
