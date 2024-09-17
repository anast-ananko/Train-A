import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  OnInit,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  TuiInputModule,
  TuiInputNumberModule,
  TuiTextfieldControllerModule,
} from '@taiga-ui/legacy';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TuiAlertService, TuiButton, TuiDialog, TuiHint } from '@taiga-ui/core';
import { TuiAutoFocus } from '@taiga-ui/cdk';
import { catchError, of, tap } from 'rxjs';
import { AdminService } from '../../../core/services/admin/admin.service';
import { CarriageManagerComponent } from '../../../shared/components/carriage-manager/carriage-manager.component';
import { Store } from '../../../store/store';

@Component({
  selector: 'app-carriages',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TuiInputModule,
    TuiInputNumberModule,
    CarriageManagerComponent,
    TuiButton,
    TuiHint,
    TuiDialog,
    TuiAutoFocus,
    TuiTextfieldControllerModule,
  ],
  templateUrl: './carriages.component.html',
  styleUrl: './carriages.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CarriagesComponent implements OnInit {
  readonly store = inject(Store);
  private readonly alerts = inject(TuiAlertService);

  open = false;
  editing = false;
  selectedCarriageCode: string | null = null;

  carriageForm = this.fb.group({
    name: ['', Validators.required],
    rows: [10, [Validators.required, Validators.min(1), Validators.max(30)]],
    leftSeats: [2, [Validators.required, Validators.min(1), Validators.max(4)]],
    rightSeats: [
      2,
      [Validators.required, Validators.min(1), Validators.max(4)],
    ],
  });

  constructor(
    private readonly fb: FormBuilder,
    private readonly adminService: AdminService,
    private readonly destroyRef: DestroyRef,
  ) {}

  ngOnInit(): void {
    this.loadCarriages();
  }

  loadCarriages(): void {
    this.adminService
      .getCarriages()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((carriages) => {
        this.store.updateCarriages(carriages);
      });
  }

  showDialog(): void {
    this.open = true;
    this.editing = false;
    this.resetForm();
  }

  // When the save button is clicked, the current carriage is either added
  // as new or updated based on the `isEditing` flag.
  onSave(): void {
    const body = this.formValues;

    if (body) {
      if (this.editing && this.selectedCarriageCode) {
        this.adminService
          .updateCarriage(body, this.selectedCarriageCode)
          .pipe(
            takeUntilDestroyed(this.destroyRef),
            tap(() => {
              const currentCarriages = this.store.carriages();
              const updatedCarriages = currentCarriages.map((carriage) =>
                carriage.code === this.selectedCarriageCode
                  ? { ...carriage, ...body }
                  : carriage,
              );

              this.store.updateCarriages(updatedCarriages);
            }),
          )
          .subscribe();
      } else {
        this.adminService
          .createCarriage(body)
          .pipe(
            takeUntilDestroyed(this.destroyRef),
            tap((newCarriageCode) => {
              const newCarriage = { code: newCarriageCode.code, ...body };
              const currentCarriages = this.store.carriages();
              const updatedCarriages = [newCarriage, ...currentCarriages];

              this.store.updateCarriages(updatedCarriages);
            }),
            catchError((errorResponse) => {
              if (errorResponse.status === 400 && errorResponse.error) {
                const { error } = errorResponse;

                if (error.reason === 'invalidUniqueKey') {
                  this.showNotification('Carriage already exists');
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

      this.resetForm();
      this.open = false;
    }
  }

  // In edit mode, the fields of the edited carriage are substituted into the form
  onEdit(code: string): void {
    this.editing = true;
    this.selectedCarriageCode = code;

    const selectedCarriage = this.store
      .carriages()
      .find((carriage) => carriage.code === code);

    if (selectedCarriage) {
      this.carriageForm.setValue({
        name: selectedCarriage.name,
        rows: selectedCarriage.rows,
        leftSeats: selectedCarriage.leftSeats,
        rightSeats: selectedCarriage.rightSeats,
      });

      this.open = true;
    }
  }

  // Showing errors from the server
  showNotification(message: string): void {
    this.alerts
      .open('', {
        label: message,
        appearance: 'error',
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }

  private resetForm(): void {
    this.carriageForm.reset({
      name: '',
      rows: 10,
      leftSeats: 2,
      rightSeats: 2,
    });
  }

  get formValues(): {
    name: string;
    rows: number;
    leftSeats: number;
    rightSeats: number;
  } {
    const { name, rows, rightSeats, leftSeats } = this.carriageForm.controls;

    return {
      name: name.value || '',
      rows: Number(rows.value) || 0,
      rightSeats: Number(rightSeats.value) || 0,
      leftSeats: Number(leftSeats.value) || 0,
    };
  }
}
