import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { TuiButton, TuiError, TuiLink, TuiTextfield } from '@taiga-ui/core';
import { TuiInputModule, TuiInputPasswordModule } from '@taiga-ui/legacy';
import { TuiConfirmService } from '@taiga-ui/kit';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { passwordMatchValidator } from '../../shared/helpers/passwordMatchValidator';
import { Store } from '../../store/store';
import { UserService } from '../../core/services/user.service';
import { minLengthWithoutSpaces } from '../../shared/helpers/minLengthWithoutSpaces';

@Component({
  selector: 'app-sign-up',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    TuiButton,
    TuiLink,
    TuiError,
    TuiInputModule,
    TuiInputPasswordModule,
    TuiTextfield,
  ],
  providers: [TuiConfirmService],
  templateUrl: './sign-up.component.html',
  styleUrl: './sign-up.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SignUpComponent implements OnInit {
  readonly store = inject(Store);

  signUpForm = this.fb.group(
    {
      email: this.fb.control('', [
        Validators.required,
        Validators.email,
        Validators.pattern(/^[\w\d_]+@[\w\d_]+\.\w{2,7}$/),
      ]),
      password: this.fb.control<string>('', [
        Validators.required,
        minLengthWithoutSpaces(8),
      ]),
      repeatPassword: this.fb.control<string>('', [Validators.required]),
    },
    { validators: passwordMatchValidator() },
  );

  ngOnInit(): void {
    this.signUpForm.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.error.set(undefined);
      });
  }

  submitted = false;
  error = signal<string | undefined>(undefined);
  isLoading = signal<boolean>(false);

  constructor(
    private readonly fb: FormBuilder,
    private readonly userService: UserService,
    private readonly router: Router,
    private readonly destroyRef: DestroyRef,
  ) {}

  onSubmit(): void {
    this.submitted = true;
    this.isLoading.set(true);

    if (this.signUpForm.valid) {
      const { email, password } = this.signUpForm.controls;

      if (email.value && password.value) {
        this.userService.signup(email.value, password.value).then((result) => {
          if (!result.error) {
            this.router.navigate(['/signin']);
          } else {
            this.error.set(result.error?.message);
            this.isLoading.set(false);
          }
        });
      }
    } else {
      this.isLoading.set(false);
    }
  }
}
