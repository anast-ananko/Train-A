import { Injectable, inject } from '@angular/core';
// import { StorageService } from './storage.service';
import { Router } from '@angular/router';
import { Store } from '../../store/store';
import { FetchClient } from './fetch/fetchClient.service';
import { ResponseError } from './errors/responce-error';
import { UserData } from '../../store/store-types';

interface ApiResult<T> {
  data?: T;
  error?: ResponseError;
}

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private readonly store = inject(Store);

  private readonly missingTokenError = async (): Promise<
    ApiResult<ResponseError>
  > => {
    return Promise.resolve({
      error: new ResponseError(
        'Error: active token is missing',
        'Unauthorized',
        0,
      ),
    });
  };

  constructor(
    readonly fetchClient: FetchClient,
    private readonly router: Router,
  ) {
    if (this.store.token()) this.getProfile();
  }

  isAdmin(): boolean {
    return this.store.userData().role === 'manager';
  }

  me(): UserData {
    return this.store.userData();
  }

  async login(
    email: string,
    password: string,
  ): Promise<ApiResult<{ token: string }>> {
    if (this.store.token()) await this.logout();
    return new Promise<ApiResult<{ token: string }>>((resolve): void => {
      this.fetchClient
        .fetch<{ token: string }>('/api/signin', {
          method: 'POST',
          body: {
            email,
            password,
          },
        })
        .then((result) => {
          const token = result.data?.token;
          if (token) {
            this.store.updateToken(token);
            resolve({ data: result.data });
          } else {
            resolve({ error: ResponseError.of(result.error) });
          }
        });
    });
  }

  async logout(): Promise<ApiResult<void>> {
    return new Promise<ApiResult<void>>((resolve): void => {
      this.fetchClient
        .fetch<ApiResult<void>>('/api/logout', {
          method: 'DELETE',
          responseType: 'none',
        })
        .then((result) => {
          if (!result.error) {
            this.store.updateToken();
            this.store.updateUserData({});
            this.router.navigate(['']);
            localStorage.clear();

            resolve({});
          } else {
            resolve({ error: ResponseError.of(result.error) });
          }
        });
    });
  }

  async signup(email: string, password: string): Promise<ApiResult<void>> {
    return new Promise<ApiResult<void>>((resolve): void => {
      this.fetchClient
        .fetch<{ token: string }>('/api/signup', {
          method: 'POST',
          body: {
            email,
            password,
          },
        })
        .then((result) => {
          resolve(
            result.error ? { error: ResponseError.of(result.error) } : {},
          );
        });
    });
  }

  async getProfile(): Promise<ApiResult<UserData>> {
    if (!this.store.token()) return this.missingTokenError();
    return new Promise<ApiResult<UserData>>((resolve): void => {
      this.fetchClient.fetch<UserData>('/api/profile').then((result) => {
        if (result.error && this.store.token()) this.store.updateToken(); // delete invalid token
        if (result.data) {
          this.store.updateUserData(result.data);
          resolve({ data: result.data });
        } else {
          resolve({ error: ResponseError.of(result.error) });
        }
      });
    });
  }

  async updateProfile(userUpdatedData: UserData): Promise<ApiResult<UserData>> {
    if (!this.store.token()) return this.missingTokenError();
    return new Promise<ApiResult<UserData>>((resolve): void => {
      this.fetchClient
        .fetch<UserData>('/api/profile', {
          method: 'PUT',
          body: { email: userUpdatedData.email, name: userUpdatedData.name },
        })
        .then((result) => {
          resolve(
            result.data
              ? { data: result.data }
              : { error: ResponseError.of(result.error) },
          );
        });
    });
  }

  async updatePassword(
    newPassword: string,
  ): Promise<ApiResult<void | ResponseError>> {
    if (!this.store.token()) return this.missingTokenError();
    return new Promise<ApiResult<void>>((resolve): void => {
      this.fetchClient
        .fetch<void>('/api/profile/password', {
          method: 'PUT',
          responseType: 'none',
          body: { password: newPassword },
        })
        .then((result) => {
          resolve(
            result.error ? { error: ResponseError.of(result.error) } : {},
          );
        });
    });
  }

  getStations(): void {
    // WIP
    this.fetchClient
      .fetch<{ stations: string }>('/api/station')
      .then((result) => {
        console.log(result);
      });
  }
}
