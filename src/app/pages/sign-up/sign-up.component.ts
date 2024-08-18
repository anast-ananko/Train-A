import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { TuiButton, TuiError, TuiLink } from '@taiga-ui/core';
import { passwordMatchValidator } from '../../shared/helpers/passwordMatchValidator';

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
  ],
  templateUrl: './sign-up.component.html',
  styleUrl: './sign-up.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SignUpComponent {
  signUpForm = this.fb.group(
    {
      email: ['', [Validators.required]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      repeatPassword: ['', [Validators.required]],
    },
    { validators: passwordMatchValidator() }
  );

  submitted = false;

  constructor(private readonly fb: FormBuilder) {}

  onSubmit(): void {
    this.submitted = true;

    if (this.signUpForm.valid) {
      console.log(this.signUpForm.value.email);
    }
  }
}
