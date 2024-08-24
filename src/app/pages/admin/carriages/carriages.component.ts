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

import { HttpClient } from '@angular/common/http';
import { switchMap, tap } from 'rxjs';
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
  // carriages: Signal<Carriage[]> = toSignal(
  //   this.carriageService.getCarriages(),
  //   { initialValue: [] },
  // );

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
    private readonly http: HttpClient,
  ) {}

  ngOnInit(): void {
    this.carriageService
      .getCarriages()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((carriages) => this.store.updateCarriages(carriages));
  }

  protected showDialog(): void {
    this.open = true;
  }

  // onCreate(): void {
  // this.editing = false;
  // this.carriageForm.reset({
  //   rows: 16,
  //   leftSeats: 2,
  //   rightSeats: 3,
  // });
  // }

  onSave(): void {
    const { name, rows, rightSeats, leftSeats } = this.carriageForm.controls;

    if (name.value && rows.value && rightSeats.value && leftSeats.value) {
      const body = {
        code: 'sa',
        name: name.value,
        rows: rows.value,
        rightSeats: rightSeats.value,
        leftSeats: leftSeats.value,
      };

      // this.carriageService
      //   .createCarriage(body)
      //   .pipe(takeUntilDestroyed(this.destroyRef))
      //   .subscribe(() => console.log(1));
      this.carriageService
        .createCarriage(body)
        .pipe(
          takeUntilDestroyed(this.destroyRef),
          switchMap(() => this.carriageService.getCarriages()),
          tap((carriages) => this.store.updateCarriages(carriages)),
        )
        .subscribe(() => console.log(1));
    }

    this.open = false;
  }
}
