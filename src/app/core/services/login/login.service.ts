import { HttpClient } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ResponseLogin } from '../../../shared/models/response';

@Injectable({
  providedIn: 'root',
})
export class LoginService {
  private readonly apiUrl = '/api';

  error = signal<string | null>(null);

  private readonly tokenKey = 'token';

  constructor(
    private readonly http: HttpClient,
    private readonly router: Router
  ) {}

  login(email: string, password: string): void {
    const body = { email, password };

    this.http.post<ResponseLogin>(`${this.apiUrl}/signin`, body).subscribe({
      next: (response): void => {
        if (response && response.token) {
          this.storeToken(response.token);
        }
        this.clearError();
        this.router.navigate(['/']);
      },
      error: (response): void => {
        this.error.set(response.error.message);
      },
    });
  }

  private storeToken(token: string): void {
    localStorage.setItem(this.tokenKey, token);
  }

  clearError(): void {
    this.error.set(null);
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    this.clearError();
  }
}
