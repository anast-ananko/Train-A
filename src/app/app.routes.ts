import { Routes } from '@angular/router';
import { SignUpComponent } from './pages/sign-up/sign-up.component';
import { SignInComponent } from './pages/sign-in/sign-in.component';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/home/home.component').then((m) => m.HomeComponent),
  },

  {
    path: 'admin',
    loadComponent: () =>
      import('./pages/admin/admin.component').then((m) => m.AdminComponent),
  },

  {
    path: 'admin/stations',
    loadComponent: () =>
      import('./pages/admin/stations/stations.component').then(
        (m) => m.StationsComponent,
      ),
  },

  {
    path: 'admin/carriages',
    loadComponent: () =>
      import('./pages/admin/carriages/carriages.component').then(
        (m) => m.CarriagesComponent,
      ),
  },

  {
    path: 'admin/routes',
    loadComponent: () =>
      import('./pages/admin/routes/routes.component').then(
        (m) => m.RoutesComponent,
      ),
  },

  {
    path: 'admin/routes/:id',
    loadComponent: () =>
      import('./pages/admin/ride/ride.component').then((m) => m.RideComponent),
  },

  {
    path: 'signin',
    loadComponent: () =>
      import('./pages/sign-in/sign-in.component').then(
        (m) => m.SignInComponent,
      ),
  },

  {
    path: 'signup',
    loadComponent: () =>
      import('./pages/sign-up/sign-up.component').then(
        (m) => m.SignUpComponent,
      ),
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
  },

  {
    path: '**',
    loadComponent: () =>
      import('./pages/page-404/page-404.component').then(
        (m) => m.Page404Component,
      ),
  },
];
