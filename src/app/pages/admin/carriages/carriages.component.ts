import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  OnInit,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TuiInputModule, TuiInputNumberModule } from '@taiga-ui/legacy';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TuiAlertService, TuiButton, TuiDialog, TuiHint } from '@taiga-ui/core';
import { TuiAutoFocus } from '@taiga-ui/cdk';
import { tap } from 'rxjs';
import { CarriagesService } from '../../../core/services/carriages/carriages.service';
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
  ],
  templateUrl: './carriages.component.html',
  styleUrl: './carriages.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CarriagesComponent implements OnInit {
  readonly store = inject(Store);
  private readonly alerts = inject(TuiAlertService);

  protected open = false;
  editing = false;
  selectedCarriageCode: string | null = null;

  carriageForm = this.fb.group({
    name: ['', Validators.required],
    rows: [10, Validators.required],
    leftSeats: [2, Validators.required],
    rightSeats: [2, Validators.required],
  });

  constructor(
    private readonly fb: FormBuilder,
    private readonly carriageService: CarriagesService,
    private readonly destroyRef: DestroyRef,
  ) {}

  ngOnInit(): void {
    this.loadCarriages();
  }

  private loadCarriages(): void {
    this.carriageService
      .getCarriages()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((carriages) => {
        this.store.updateCarriages(carriages);
      });
  }

  protected showDialog(): void {
    this.open = true;
    this.editing = false;
  }

  onSave(): void {
    const body = this.formValues;

    if (body) {
      this.checkNameAndCode();

      if (this.editing && this.selectedCarriageCode && !this.findMatchCode()) {
        this.carriageService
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
        this.carriageService
          .createCarriage(body)
          .pipe(
            takeUntilDestroyed(this.destroyRef),
            tap((newCarriageCode) => {
              const newCarriage = { code: newCarriageCode.code, ...body };
              const currentCarriages = this.store.carriages();
              const updatedCarriages = [newCarriage, ...currentCarriages];

              this.store.updateCarriages(updatedCarriages);
            }),
          )
          .subscribe();
      }

      this.resetForm();
      this.open = false;
    }
  }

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

  protected showNotification(): void {
    this.alerts
      .open('', {
        label: 'A carriage with this code/name already exists!',
      })
      .subscribe();
  }

  private checkNameAndCode(): void {
    const matchName = this.store
      .carriages()
      .find((item) => item.name === this.formValues?.name);

    if (matchName || this.findMatchCode()) {
      this.showNotification();
    }
  }

  private findMatchCode(): boolean {
    return this.store
      .carriages()
      .some((item) => item.code === this.formValues?.name);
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
  } | null {
    const { name, rows, rightSeats, leftSeats } = this.carriageForm.controls;

    if (name.value && rows.value && rightSeats.value && leftSeats.value) {
      return {
        name: name.value,
        rows: Number(rows.value),
        rightSeats: Number(rightSeats.value),
        leftSeats: Number(leftSeats.value),
      };
    }

    return null;
  }
}
