import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { TuiButton, TuiError, TuiLink } from '@taiga-ui/core';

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
export class SignInComponent {
  signInForm = this.fb.group({
    email: [
      '',
      [Validators.required, Validators.pattern(/^[\w\d_]+@[\w\d_]+\.\w{2,7}$/)],
    ],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  submitted = false;

  constructor(private readonly fb: FormBuilder) {}

  onSubmit(): void {
    this.submitted = true;
  }
}
