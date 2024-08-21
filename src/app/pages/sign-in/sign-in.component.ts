import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { TuiButton, TuiError, TuiLink } from '@taiga-ui/core';
import { TuiInputModule, TuiInputPasswordModule } from '@taiga-ui/legacy';
import { UserService } from '../../core/services/user.service';
import { Store } from '../../store/store';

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
  ],
  templateUrl: './sign-in.component.html',
  styleUrl: './sign-in.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SignInComponent {
  readonly store = inject(Store);

  signInForm = this.fb.group({
    email: this.fb.control('', [
      Validators.required,
      Validators.email,
      Validators.pattern(/^[\w\d_]+@[\w\d_]+\.\w{2,7}$/),
    ]),
    password: this.fb.control('', [
      Validators.required,
      Validators.minLength(8),
    ]),
  });

  submitted = false;
  error = signal<string | undefined>(undefined);

  constructor(
    private readonly fb: FormBuilder,
    private readonly userService: UserService,
    private readonly router: Router,
  ) {}

  onSubmit(): void {
    this.submitted = true;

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
          }
        });
      }
    }
  }
}

// export class SignInComponent {
//   constructor(private readonly userService: UserService) {}

//   login(email = 'admin@admin.com', password = 'my-password'): void {
//     this.userService.login(email, password).then((result) => {
//       if (result.data) {
//         console.log('login success:', result.data.token);
//       } else {
//         console.log('login failure:', result.error?.message);
//       }
//     });
//   }

//   logout(): void {
//     this.userService.logout().then((result) => {
//       if (result.error) {
//         console.log('logout failure:', result.error.message);
//       } else {
//         console.log('logout success:');
//       }
//     });
//   }

//   signup(email = 'user@mail.com', password = 'Password1@'): void {
//     this.userService.signup(email, password).then((result) => {
//       if (result.data) {
//         console.log('signup success:', result.data);
//       } else {
//         console.log('signup failure:', result.error?.message);
//       }
//     });
//   }

//   getProfile(): void {
//     this.userService.getProfile().then((result) => {
//       if (result.data) {
//         console.log('getProfile success:', result.data);
//       } else {
//         console.log('getProfile failure:', result.error?.message);
//       }
//     });
//   }

//   updateProfile(): void {
//     this.userService
//       .updateProfile({ email: 'user@mail.com', name: 'New Name' })
//       .then((result) => {
//         if (result.data) {
//           console.log('updateProfile success:', result.data);
//         } else {
//           console.log('updateProfile failure:', result.error?.message);
//         }
//       });
//   }

//   updatePassword(): void {
//     this.userService.updatePassword('NewPassword999@').then((result) => {
//       if (!result.error) {
//         console.log('updatePassword success');
//       } else {
//         console.log('updatePassword failure:', result.error?.message);
//       }
//     });
//   }

//   getStations(): void {
//     this.userService.getStations();
//   }
// }
