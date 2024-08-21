import { HttpClient } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly apiUrl = '/api';

  error = signal<string | null>(null);

  constructor(
    private readonly http: HttpClient,
    private readonly router: Router,
  ) {}

  signUp(email: string, password: string): void {
    const body = { email, password };

    this.http.post(`${this.apiUrl}/signup`, body).subscribe({
      next: (): void => {
        this.clearError();
        this.router.navigate(['/signin']);
      },
      error: (response): void => {
        this.error.set(response.error.message);
      },
    });
  }

  clearError(): void {
    this.error.set(null);
  }
}
