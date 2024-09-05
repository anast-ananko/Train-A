import { Routes } from '@angular/router';
import { ManagerRoleResolver } from './core/guards/manager-role.resolver';
import { AuthGuard } from './core/guards/auth/auth.guard';
import { PreventUnauthorizedResolver } from './core/guards/prevent-unauthorized.resolver';
import { TripResolver } from './core/guards/trip.resolver';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/home/home.component').then((m) => m.HomeComponent),
  },

  {
    path: 'trip/:rideId',
    resolve: { trip: TripResolver },
    loadComponent: () =>
      import('./pages/trip/trip.component').then((m) => m.TripComponent),
  },

  {
    path: 'admin',
    loadComponent: () =>
      import('./pages/admin/admin.component').then((m) => m.AdminComponent),
    resolve: { managerResolved: ManagerRoleResolver },
    children: [
      {
        path: 'stations',
        loadComponent: () =>
          import('./pages/admin/stations/stations.component').then(
            (m) => m.StationsComponent,
          ),
      },

      {
        path: 'carriages',
        loadComponent: () =>
          import('./pages/admin/carriages/carriages.component').then(
            (m) => m.CarriagesComponent,
          ),
      },

      {
        path: 'routes',
        loadComponent: () =>
          import('./pages/admin/routes/routes.component').then(
            (m) => m.RoutesComponent,
          ),
      },
      {
        path: 'routes/:id',
        loadComponent: () =>
          import('./pages/admin/ride/ride.component').then(
            (m) => m.RideComponent,
          ),
      },
      { path: '', redirectTo: 'stations', pathMatch: 'full' },
    ],
  },

  {
    path: 'signin',
    loadComponent: () =>
      import('./pages/sign-in/sign-in.component').then(
        (m) => m.SignInComponent,
      ),
    canActivate: [AuthGuard],
  },

  {
    path: 'signup',
    loadComponent: () =>
      import('./pages/sign-up/sign-up.component').then(
        (m) => m.SignUpComponent,
      ),
    canActivate: [AuthGuard],
  },

  {
    path: 'profile',
    loadComponent: () =>
      import('./pages/profile/profile.component').then(
        (m) => m.ProfileComponent,
      ),
  },

  {
    path: 'orders',
    loadComponent: () =>
      import('./pages/orders/orders.component').then((m) => m.OrdersComponent),
    resolve: { resolvedData: PreventUnauthorizedResolver },
  },

  {
    path: '**',
    loadComponent: () =>
      import('./pages/page-404/page-404.component').then(
        (m) => m.Page404Component,
      ),
  },
];
