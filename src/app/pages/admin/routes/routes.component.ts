import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { TuiButton } from '@taiga-ui/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { forkJoin, map } from 'rxjs';
import { TuiPagination } from '@taiga-ui/kit';
import { RouteCardComponent } from '../../../shared/components/route-card/route-card.component';
import { CarriagesService } from '../../../core/services/carriages/carriages.service';
import { Store } from '../../../store/store';
import { TrainRoute } from '../../../shared/models/trainRoute';

@Component({
  selector: 'app-routes',
  standalone: true,
  imports: [CommonModule, RouteCardComponent, TuiButton, TuiPagination],
  templateUrl: './routes.component.html',
  styleUrl: './routes.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RoutesComponent implements OnInit {
  readonly store = inject(Store);

  protected length = signal(0);
  protected index = 0;
  private readonly pageSize = 10;
  protected paginatedRoutes: TrainRoute[] = [];

  constructor(
    private readonly carriageService: CarriagesService,
    private readonly destroyRef: DestroyRef,
  ) {}

  ngOnInit(): void {
    this.loadRoutes();
  }

  private loadRoutes(): void {
    forkJoin({
      routes: this.carriageService.getRoutes(),
      stations: this.carriageService.getStations(),
      carriages: this.carriageService.getCarriages(),
    })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        map(({ routes, stations, carriages }) => {
          const stationMap = new Map<number, string>();
          stations.forEach((station) => {
            stationMap.set(station.id, station.city);
          });

          const carriageMap = new Map<string, string>();
          carriages.forEach((carriage) => {
            carriageMap.set(carriage.code, carriage.name);
          });

          const updatedRoutes = routes.map((route) => {
            const updatedPath = route.path.map(
              (stationId) =>
                stationMap.get(Number(stationId)) || 'Unknown Station',
            );

            const updatedCarriages = route.carriages.map(
              (carriageCode) =>
                carriageMap.get(carriageCode) || 'Unknown Carriage',
            );

            return {
              ...route,
              path: updatedPath,
              carriages: updatedCarriages,
            };
          });

          return updatedRoutes;
        }),
      )
      .subscribe((updatedRoutes) => {
        this.store.updateRoutes(updatedRoutes);

        this.length.set(Math.ceil(updatedRoutes.length / this.pageSize));
        this.paginate();
      });
  }

  protected goToPage(index: number): void {
    this.index = index;
    this.paginate();
  }

  private paginate(): void {
    const start = this.index * this.pageSize;
    const end = start + this.pageSize;
    this.paginatedRoutes = this.store.routes().slice(start, end);
  }
}
