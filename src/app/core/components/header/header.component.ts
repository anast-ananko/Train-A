import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TuiActiveZone, TuiObscured } from '@taiga-ui/cdk';
import { CommonModule } from '@angular/common';
import { TuiIcon, TuiDropdown, TuiLink } from '@taiga-ui/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [
    CommonModule,
    TuiDropdown,
    TuiLink,
    TuiIcon,
    TuiActiveZone,
    TuiObscured,
  ],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeaderComponent {
  protected open = false;

  user = {
    isAuthenticated: true,
    role: 'admin',
  };

  constructor(readonly router: Router) {}

  protected onObscured(obscured: boolean): void {
    if (obscured) {
      this.open = false;
    }
  }

  protected onActiveZone(active: boolean): void {
    this.open = active && this.open;
  }

  protected onClick(): void {
    this.open = !this.open;
  }

  navigateTo(path: string): void {
    this.router.navigate([path]);
    this.open = false;
  }

  logout(): void {
    console.log('User logged out');
    this.user.isAuthenticated = false;
  }
}
