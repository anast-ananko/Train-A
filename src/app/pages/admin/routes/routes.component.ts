import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { TuiButton, TuiDataList, TuiDialog } from '@taiga-ui/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { forkJoin, map } from 'rxjs';
import { TuiDataListWrapper, TuiPagination } from '@taiga-ui/kit';
import {
  FormArray,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
} from '@angular/forms';
import { TuiSelectModule } from '@taiga-ui/legacy';
import { RouteCardComponent } from '../../../shared/components/route-card/route-card.component';
import { CarriagesService } from '../../../core/services/carriages/carriages.service';
import { Store } from '../../../store/store';
import { TrainRoute } from '../../../shared/models/trainRoute';
import { minArrayLengthValidator } from '../../../shared/helpers/minArrayLengthValidator';

@Component({
  selector: 'app-routes',
  standalone: true,
  imports: [
    CommonModule,
    RouteCardComponent,
    ReactiveFormsModule,
    TuiButton,
    TuiPagination,
    TuiSelectModule,
    TuiDialog,
    TuiDataListWrapper,
    TuiDataList,
  ],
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

  protected open = signal(false);
  editing = false;
  selectedRouteId: string | null = null;

  carriageNames: string[] = [];

  trainRouteForm = this.fb.group({
    carriages: this.fb.array([this.createCarriageSelect()], {
      validators: minArrayLengthValidator(3),
    }),
  });

  constructor(
    private readonly fb: FormBuilder,
    private readonly carriageService: CarriagesService,
    private readonly destroyRef: DestroyRef,
  ) {}

  ngOnInit(): void {
    this.loadRoutes();

    this.carriageService
      .getCarriages()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((carriages) => {
        this.store.updateCarriages(carriages);
        this.carriageNames = carriages.map((carriage) => carriage.name);
      });

    this.carriages.valueChanges.subscribe((values) => {
      if (values[values.length - 1].carriage) {
        this.addCarriageSelect();
      }
    });
  }

  createCarriageSelect(): FormGroup {
    return this.fb.group({
      carriage: [''],
    });
  }

  get carriages(): FormArray {
    return this.trainRouteForm.get('carriages') as FormArray;
  }

  addCarriageSelect(): void {
    this.carriages.push(this.createCarriageSelect());
  }

  onSubmit(): void {
    this.open.set(false);
  }

  private loadRoutes(): void {
    forkJoin({
      routes: this.carriageService.getRoutes(),
      stations: this.carriageService.getStations(),
    })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        map(({ routes, stations }) => {
          const stationMap = new Map<number, string>();
          stations.forEach((station) => {
            stationMap.set(station.id, station.city);
          });

          const carriageMap = new Map<string, string>();
          this.store.carriages().forEach((carriage) => {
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

  protected showForm(): void {
    this.open.set(true);
    this.editing = false;
  }

  resetForm(): void {
    this.trainRouteForm.reset({
      carriages: [this.createCarriageSelect()],
    });
  }
}
