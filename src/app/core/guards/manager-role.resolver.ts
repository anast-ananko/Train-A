import { Resolve, Router } from '@angular/router';
import { inject, Injectable } from '@angular/core';
import { UserService } from '../services/user.service';

@Injectable({
  providedIn: 'root',
})
export class ManagerRoleResolver implements Resolve<boolean> {
  readonly router = inject(Router);
  readonly userService = inject(UserService);

  async resolve(): Promise<boolean> {
    const userRole = await this.userService
      .getProfile()
      .then((response) => response.data?.role);

    if (userRole === 'manager') {
      return true;
    }
    await this.router.navigate(['']);
    return false;
  }
}
