import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { TuiButton, TuiError, TuiLink, TuiTextfield } from '@taiga-ui/core';
import { TuiInputModule, TuiInputPasswordModule } from '@taiga-ui/legacy';
import { passwordMatchValidator } from '../../shared/helpers/passwordMatchValidator';
import { Store } from '../../store/store';
import { UserService } from '../../core/services/user.service';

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
  templateUrl: './sign-up.component.html',
  styleUrl: './sign-up.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SignUpComponent {
  readonly store = inject(Store);

  signUpForm = this.fb.group(
    {
      email: this.fb.control('', [Validators.required, Validators.email]),
      password: this.fb.control<string>('', [
        Validators.required,
        Validators.minLength(8),
      ]),
      repeatPassword: this.fb.control<string>('', [Validators.required]),
    },
    { validators: passwordMatchValidator() },
  );

  submitted = false;
  error = signal<string | undefined>(undefined);

  constructor(
    private readonly fb: FormBuilder,
    private readonly userService: UserService,
    private readonly router: Router,
  ) {}

  onSubmit(): void {
    this.submitted = true;

    if (this.signUpForm.valid) {
      const { email, password } = this.signUpForm.controls;

      if (email.value && password.value) {
        this.userService.signup(email.value, password.value).then((result) => {
          if (!result.error) {
            this.router.navigate(['/signin']);
          } else {
            this.error.set(result.error?.message);
          }
        });
      }
    }
  }
}
