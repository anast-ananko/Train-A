import { inject, Injectable } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Store } from '../../../store/store';

@Injectable()
export class PermissionsService {
  readonly store = inject(Store);

  constructor(private readonly router: Router) {}

  canActivate(): boolean {
    const token = localStorage.getItem('token-7a52ea2e');

    if (!token) {
      return true;
    }

    this.router.navigate(['/']);
    return false;
  }
}

export const AuthGuard: CanActivateFn = (): boolean => {
  return inject(PermissionsService).canActivate();
};
