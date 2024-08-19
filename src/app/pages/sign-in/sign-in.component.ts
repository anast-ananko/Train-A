import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  OnInit,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TuiButton, TuiError, TuiLink } from '@taiga-ui/core';
import { LoginService } from '../../core/services/login/login.service';

@Component({
  selector: 'app-sign-in',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    TuiButton,
    TuiLink,
    TuiError,
  ],
  templateUrl: './sign-in.component.html',
  styleUrl: './sign-in.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SignInComponent implements OnInit {
  signInForm = this.fb.group({
    email: this.fb.control<string>('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    password: this.fb.control<string>('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(8)],
    }),
  });

  submitted = false;
  error = computed(() => this.loginService.error());

  constructor(
    private readonly fb: FormBuilder,
    private readonly loginService: LoginService,
    private readonly destroyRef: DestroyRef
  ) {}

  ngOnInit(): void {
    this.signInForm.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.loginService.clearError();
      });
  }

  onSubmit(): void {
    this.submitted = true;

    if (this.signInForm.valid) {
      const { email, password } = this.signInForm.controls;

      if (email && password) {
        this.loginService.login(email.value, password.value);
      }
    }
  }
}
