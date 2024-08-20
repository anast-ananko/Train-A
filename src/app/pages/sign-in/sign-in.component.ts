import { ChangeDetectionStrategy, Component } from '@angular/core';
import { UserService } from '../../core/services/user.service';

@Component({
  selector: 'app-sign-in',
  standalone: true,
  imports: [],
  templateUrl: './sign-in.component.html',
  styleUrl: './sign-in.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SignInComponent {
  constructor(private readonly userService: UserService) {}

  login(email = 'admin@admin.com', password = 'my-password'): void {
    this.userService.login(email, password).then((result) => {
      if (result.data) {
        console.log('login success:', result.data.token);
      } else {
        console.log('login failure:', result.error?.message);
      }
    });
  }

  logout(): void {
    this.userService.logout().then((result) => {
      if (result.error) {
        console.log('logout failure:', result.error.message);
      } else {
        console.log('logout success:');
      }
    });
  }

  signup(email = 'user@mail.com', password = 'Password1@'): void {
    this.userService.signup(email, password).then((result) => {
      if (result.data) {
        console.log('signup success:', result.data);
      } else {
        console.log('signup failure:', result.error?.message);
      }
    });
  }

  getProfile(): void {
    this.userService.getProfile().then((result) => {
      if (result.data) {
        console.log('getProfile success:', result.data);
      } else {
        console.log('getProfile failure:', result.error?.message);
      }
    });
  }

  updateProfile(): void {
    this.userService
      .updateProfile({ email: 'user@mail.com', name: 'New Name' })
      .then((result) => {
        if (result.data) {
          console.log('updateProfile success:', result.data);
        } else {
          console.log('updateProfile failure:', result.error?.message);
        }
      });
  }

  updatePassword(): void {
    this.userService.updatePassword('NewPassword999@').then((result) => {
      if (!result.error) {
        console.log('updatePassword success');
      } else {
        console.log('updatePassword failure:', result.error?.message);
      }
    });
  }

  getStations(): void {
    this.userService.getStations();
  }
}
