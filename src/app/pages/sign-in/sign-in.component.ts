import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
  OnInit,
  DestroyRef,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { TuiButton, TuiError, TuiLink, TuiTextfield } from '@taiga-ui/core';
import {
  TuiInputModule,
  TuiInputPasswordModule,
  TuiTextfieldControllerModule,
} from '@taiga-ui/legacy';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { UserService } from '../../core/services/user.service';
import { Store } from '../../store/store';
import { noWhitespaceOnlyValidator } from '../../shared/helpers/noWhitespaceOnlyValidator';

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
    TuiInputModule,
    TuiInputPasswordModule,
    TuiTextfieldControllerModule,
    TuiTextfield,
  ],
  templateUrl: './sign-in.component.html',
  styleUrl: './sign-in.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SignInComponent implements OnInit {
  readonly store = inject(Store);

  signInForm = this.fb.group({
    email: this.fb.control('', [
      Validators.required,
      Validators.email,
      Validators.pattern(/^[\w\d_]+@[\w\d_]+\.\w{2,7}$/),
    ]),
    password: this.fb.control('', [
      Validators.required,
      noWhitespaceOnlyValidator(),
    ]),
  });

  submitted = false;
  error = signal<string | undefined>(undefined);
  isLoading = signal<boolean>(false);

  constructor(
    private readonly fb: FormBuilder,
    private readonly userService: UserService,
    private readonly router: Router,
    private readonly destroyRef: DestroyRef,
  ) {}

  ngOnInit(): void {
    this.signInForm.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.error.set(undefined);
      });
  }

  onSubmit(): void {
    this.submitted = true;
    this.isLoading.set(true);

    if (this.signInForm.valid) {
      const { email, password } = this.signInForm.controls;

      if (email.value && password.value) {
        this.userService.login(email.value, password.value).then((result) => {
          if (result.data) {
            this.userService.getProfile().then((res) => {
              if (res.data) {
                this.store.updateUserData(res.data);
              }
            });
            this.router.navigate(['/']);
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
