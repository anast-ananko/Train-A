import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { UserData } from '../../../store/store-types';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private readonly apiUrl = '/api/profile';

  constructor(private readonly http: HttpClient) {}

  fetchUser(): Observable<UserData> {
    const token = localStorage.getItem('token');

    let headers = new HttpHeaders();
    if (token) {
      headers = headers.append('Authorization', `Bearer ${token}`);
    }

    const options = { headers };

    return this.http.get<UserData>(this.apiUrl, options);
  }
}
