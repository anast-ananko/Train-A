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
import { TuiButton, TuiDialog, TuiHint } from '@taiga-ui/core';
import { TuiAutoFocus } from '@taiga-ui/cdk';
import { map, switchMap, tap } from 'rxjs';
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
    this.carriageService
      .getCarriages()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((carriages) => this.store.updateCarriages(carriages));
  }

  protected showDialog(): void {
    this.open = true;
    this.editing = false;
  }

  onSave(): void {
    const { name, rows, rightSeats, leftSeats } = this.carriageForm.controls;

    if (name.value && rows.value && rightSeats.value && leftSeats.value) {
      const body = {
        name: name.value,
        rows: Number(rows.value),
        rightSeats: Number(rightSeats.value),
        leftSeats: Number(leftSeats.value),
      };

      if (this.editing && this.selectedCarriageCode) {
        console.log('edeee');
        this.carriageService
          .updateCarriage(body, this.selectedCarriageCode)
          .pipe(
            takeUntilDestroyed(this.destroyRef),
            switchMap(() => this.carriageService.getCarriages()),
            tap((carriages) => this.store.updateCarriages(carriages)),
          )
          .subscribe();
      } else {
        this.carriageService
          .createCarriage(body)
          .pipe(
            takeUntilDestroyed(this.destroyRef),
            switchMap((newCarriageCode) => {
              return this.carriageService.getCarriages().pipe(
                map((carriages) => {
                  const newCarriage = { code: newCarriageCode.code, ...body };
                  return [newCarriage, ...carriages];
                }),
              );
            }),
            tap((carriages) => {
              this.store.updateCarriages(carriages);
            }),
          )
          .subscribe();
      }
    }

    this.carriageForm.reset({
      name: '',
      rows: 10,
      leftSeats: 2,
      rightSeats: 2,
    });
    this.open = false;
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

  get formValues(): {
    name: string;
    rows: number;
    leftSeats: number;
    rightSeats: number;
  } {
    const { name, rows, rightSeats, leftSeats } = this.carriageForm.controls;
    return {
      name: name.value ?? '',
      rows: Number(rows.value) || 0,
      leftSeats: Number(leftSeats.value) || 0,
      rightSeats: Number(rightSeats.value) || 0,
    };
  }
}
