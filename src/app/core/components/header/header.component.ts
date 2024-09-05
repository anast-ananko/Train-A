import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  DestroyRef,
  OnInit,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs/operators';
import { TuiActiveZone, TuiObscured } from '@taiga-ui/cdk';
import { CommonModule } from '@angular/common';
import { TuiIcon, TuiDropdown, TuiLink } from '@taiga-ui/core';
import { Router, NavigationEnd } from '@angular/router';
import { UserService } from '../../services/user.service';
import { Store } from '../../../store/store';
import { NavigationStateService } from '../../services/navigation-state.service';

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
export class HeaderComponent implements OnInit {
  readonly store = inject(Store);
  protected open = false;

  readonly userRole = computed(() => this.store.userData().role);

  constructor(
    readonly router: Router,
    private readonly userService: UserService,
    private readonly destroyRef: DestroyRef,
    private readonly navigationService: NavigationStateService,
  ) {}

  ngOnInit(): void {
    this.router.events
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        filter((event) => event instanceof NavigationEnd),
        map((event) => event as NavigationEnd),
      )
      .subscribe((event) => {
        this.navigationService.addUrl(event.urlAfterRedirects);
      });
  }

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
    this.userService.logout();
  }
}
