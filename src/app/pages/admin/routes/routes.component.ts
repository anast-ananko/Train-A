import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import {
  TuiAlertService,
  TuiButton,
  TuiDataList,
  TuiDialog,
  TuiDialogService,
} from '@taiga-ui/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, forkJoin, map, of, tap } from 'rxjs';
import {
  TUI_CONFIRM,
  TuiConfirmData,
  TuiDataListWrapper,
  TuiPagination,
} from '@taiga-ui/kit';
import {
  FormArray,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
} from '@angular/forms';
import { TuiSelectModule } from '@taiga-ui/legacy';
import { HttpResponse } from '@angular/common/http';
import { RouteCardComponent } from '../../../shared/components/route-card/route-card.component';
import { AdminService } from '../../../core/services/admin/admin.service';
import { Store } from '../../../store/store';
import { TrainRoute, UIRoute } from '../../../shared/models/trainRoute';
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
  private readonly dialogs = inject(TuiDialogService);
  private readonly alerts = inject(TuiAlertService);

  protected length = signal(0);
  protected index = 0;
  private readonly pageSize = 10;
  protected updatedRoutes = signal<UIRoute[]>([]);
  protected paginatedRoutes = signal<UIRoute[]>([]);

  protected open = false;
  editing = false;
  selectedRouteId: number | null = null;

  carriageNames = signal<string[]>([]);
  stationsCities = signal<string[]>([]);
  stationStates: { index: number; availableCities: string[] }[] = [];

  trainRouteForm = this.fb.group({
    stations: this.fb.array([this.createStationSelect()], {
      validators: minArrayLengthValidator(3, 'station'),
    }),
    carriages: this.fb.array([this.createCarriageSelect()], {
      validators: minArrayLengthValidator(3, 'carriage'),
    }),
  });

  constructor(
    private readonly fb: FormBuilder,
    private readonly adminService: AdminService,
    private readonly destroyRef: DestroyRef,
  ) {}

  ngOnInit(): void {
    this.loadRoutes();

    // Subscribe to change select field to recalculate connected stations and add one empty select
    this.stations.controls.forEach((control, index) => {
      control
        .get('station')
        ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe((selectedStationCity) => {
          this.handleStationChange(selectedStationCity, index);
        });
    });

    // Subscribe to change select field to add one empty select
    this.carriages.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((values) => {
        if (values.length > 0 && values[values.length - 1].carriage) {
          this.addCarriageSelect();
        }
      });
  }

  createStationSelect(): FormGroup {
    return this.fb.group({
      station: [''],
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

  get stations(): FormArray {
    return this.trainRouteForm.get('stations') as FormArray;
  }

  // Getting connected stations, removing unnecessary select fields
  private handleStationChange(
    selectedStationCity: string,
    index: number,
  ): void {
    if (selectedStationCity) {
      for (let i = this.stations.length - 1; i > index; i--) {
        this.stations.removeAt(i);
        this.stationStates.splice(i, 1);
      }

      if (index + 1 < this.stations.length) {
        const connectedStations =
          this.getConnectedStations(selectedStationCity);
        this.stationStates[index + 1].availableCities = connectedStations;

        this.stations.at(index + 1).patchValue({ station: '' });
        this.stations.at(index + 1).markAsPristine();
      }

      if (index === this.stations.length - 1) {
        const connectedStations =
          this.getConnectedStations(selectedStationCity);
        if (connectedStations.length > 0) {
          this.addStationSelect();
        }
      }
    }
  }

  // Adding a new select with a subscription to changes and a list of connected stations
  private addStationSelect(): void {
    const newControl = this.createStationSelect();
    this.stations.push(newControl);

    const index = this.stations.length - 1;

    const previousStationCity =
      index > 0 ? this.stations.at(index - 1).get('station')?.value : null;

    const availableCities = previousStationCity
      ? this.getConnectedStations(previousStationCity)
      : [...this.stationsCities()];
    this.stationStates.push({ index, availableCities });

    newControl
      .get('station')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((selectedStationCity) => {
        this.handleStationChange(selectedStationCity, index);
      });
  }

  private addCarriageSelect(): void {
    this.carriages.push(this.createCarriageSelect());
  }

  protected showDialog(): void {
    this.open = true;
    this.editing = false;
    this.resetForm();
  }

  // Loading all routes, then loading stations and carriages to replace the id
  // and code fields with city names and carriage names, respectively
  private loadRoutes(): void {
    forkJoin({
      routes: this.adminService.getRoutes(),
      stations: this.adminService.getStations(),
      carriages: this.adminService.getCarriages(),
    })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        map(({ routes, stations, carriages }) => {
          this.length.set(Math.ceil(routes.length / this.pageSize));

          const stationMap = new Map<number, string>();
          stations.forEach((station) => {
            stationMap.set(station.id, station.city);
          });

          const carriageMap = new Map<string, string>();
          carriages.forEach((carriage) => {
            carriageMap.set(carriage.code, carriage.name);
          });

          this.store.updateRoutes(routes);
          this.store.updateCarriages(carriages);
          this.carriageNames.set(carriages.map((carriage) => carriage.name));

          this.store.updateStations(stations);
          this.stationsCities.set(stations.map((station) => station.city));
          this.stationStates = [
            {
              index: 0,
              availableCities: [...this.stationsCities()],
            },
          ];

          this.updatedRoutes.set(
            routes.map((route) => {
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
            }),
          );

          return routes;
        }),
      )
      .subscribe(() => {
        this.paginate();
      });
  }

  // Save or update depending on the isEditing flag,
  // convert city and name fields to id and code respectively
  protected onSave(): void {
    const { stations, carriages } = this.trainRouteForm.controls;

    const stationNames = stations.value
      .map((station) => station.station)
      .slice(0, -1);
    const stationIds: number[] = stationNames
      .map(
        (stationName) =>
          this.store.stations().find((s) => s.city === stationName)?.id,
      )
      .filter((id): id is number => id !== undefined);

    const carriageNames = carriages.value
      .map((carriage) => carriage.carriage)
      .slice(0, -1);
    const carriageCodes: string[] = carriageNames
      .map(
        (carriageName) =>
          this.store.carriages().find((s) => s.name === carriageName)?.code,
      )
      .filter((code): code is string => code !== undefined);

    const body = {
      path: stationIds,
      carriages: carriageCodes,
    };

    if (body) {
      if (this.editing && this.selectedRouteId) {
        this.adminService
          .updateRoute(body, this.selectedRouteId)
          .pipe(
            takeUntilDestroyed(this.destroyRef),
            tap(() => {
              const currentRoutes = this.store.routes();
              const updatedRoutes = currentRoutes.map((route) =>
                route.id === this.selectedRouteId
                  ? { ...route, ...body }
                  : route,
              );

              this.store.updateRoutes(updatedRoutes);
              this.refreshUI(updatedRoutes);
            }),
          )
          .subscribe();
      } else {
        this.adminService
          .createRoute(body)
          .pipe(
            takeUntilDestroyed(this.destroyRef),
            tap((newRouteId) => {
              const newRoute = { id: newRouteId.id, ...body };

              const currentRoutes = this.store.routes();
              const updatedRoutes = [...currentRoutes, newRoute];

              this.store.updateRoutes(updatedRoutes);

              this.updatePagination(updatedRoutes, false);

              this.refreshUI(updatedRoutes);
            }),
          )
          .subscribe();
      }
    }

    this.resetForm();
    this.open = false;
  }

  protected goToPage(index: number): void {
    this.index = index;
    this.paginate();
  }

  // Pagination
  private paginate(): void {
    const start = this.index * this.pageSize;
    const end = start + this.pageSize;
    this.paginatedRoutes.set(this.updatedRoutes().slice(start, end));
  }

  private resetForm(): void {
    this.stations.clear();
    this.carriages.clear();
    this.trainRouteForm.reset();

    this.stationStates = [];

    this.addStationSelect();
    this.addCarriageSelect();
  }

  private getConnectedStations(currentStationCity: string): string[] {
    const currentStation = this.store
      .stations()
      .find((station) => station.city === currentStationCity);

    if (!currentStation) {
      return [];
    }

    const connectedStationIds = currentStation.connectedTo.map(
      (conn) => conn.id,
    );

    const connectedCities = this.store
      .stations()
      .filter((station) => connectedStationIds.includes(station.id))
      .map((station) => station.city);

    return connectedCities;
  }

  onDeleteRoute(id: number): void {
    const data: TuiConfirmData = {
      appearance: 'warning',
      content: `Are you sure you want to delete Route ${id}?`,
      yes: 'Yes, delete the route',
      no: 'No, keep the route',
    };

    this.dialogs
      .open<boolean>(TUI_CONFIRM, {
        size: 's',
        data,
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((confirmed) => {
        if (confirmed) {
          this.deleteRoute(id);
        }
      });
  }

  // Removing a route and handling server errors
  private deleteRoute(id: number): void {
    this.adminService
      .deleteRoute(id)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        tap((response: HttpResponse<void>) => {
          if (response.status === 200) {
            const currentRoutes = this.store.routes();

            const updatedRoutes = currentRoutes.filter(
              (route) => route.id !== id,
            );

            this.store.updateRoutes(updatedRoutes);

            this.updatePagination(updatedRoutes, true);

            this.refreshUI(updatedRoutes);
          }
        }),
        catchError((errorResponse) => {
          if (errorResponse.status === 400 && errorResponse.error) {
            const { error } = errorResponse;

            if (error.reason === 'recordNotFound') {
              this.showNotification('Route not found');
            } else if (error.reason === 'recordInUse') {
              this.showNotification('Route is already used');
            } else {
              this.showNotification(
                'An unexpected error occurred. Please try again later.',
              );
            }
          }

          return of(null);
        }),
      )
      .subscribe();
  }

  protected showNotification(message: string): void {
    this.alerts
      .open('', {
        label: message,
        appearance: 'error',
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }

  // In edit mode, the fields of the edited route are substituted into the form
  onEdit(id: number): void {
    this.editing = true;
    this.selectedRouteId = id;

    const selectedRoute = this.updatedRoutes().find((route) => route.id === id);

    if (selectedRoute) {
      selectedRoute.path.forEach((station, index) => {
        if (index < this.trainRouteForm.controls.stations.length) {
          this.trainRouteForm.controls.stations.at(index).setValue({ station });
        }
      });

      selectedRoute.carriages.forEach((carriage, index) => {
        if (index < this.trainRouteForm.controls.carriages.length) {
          this.trainRouteForm.controls.carriages
            .at(index)
            .setValue({ carriage });
        }
      });

      this.open = true;
    }
  }

  // Update display when adding and deleting (due to pagination)
  private refreshUI(updatedRoutes: TrainRoute[]): void {
    this.updatedRoutes.set(
      updatedRoutes.map((route) => {
        const updatedPath = route.path.map(
          (stationId) =>
            this.store.stations().find((station) => station.id === stationId)
              ?.city || 'Unknown Station',
        );

        const updatedCarriages = route.carriages.map(
          (carriageCode) =>
            this.store
              .carriages()
              .find((carriage) => carriage.code === carriageCode)?.name ||
            'Unknown Carriage',
        );

        return {
          ...route,
          path: updatedPath,
          carriages: updatedCarriages,
        };
      }),
    );

    this.paginate();
  }

  // Recalculation of the number of pagination pages when deleting and adding a route
  private updatePagination(routes: TrainRoute[], isDeleting: boolean): void {
    const totalItems = routes.length;
    const totalPages = Math.ceil(totalItems / this.pageSize);
    this.length.set(totalPages);

    if (isDeleting) {
      if (this.index >= totalPages) {
        this.index = totalPages > 0 ? totalPages - 1 : 0;
      }
    } else if (totalItems % this.pageSize === 1) {
      this.index = totalPages - 1;
    }
  }
}
