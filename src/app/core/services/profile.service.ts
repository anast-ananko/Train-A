import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { UserData } from '../../store/store-types';

@Injectable({
  providedIn: 'root',
})
export class ProfileService {
  private readonly signUpUrl = '/api/signup';
  private readonly signInUrl = '/api/signin';
  private readonly profileUrl = '/api/profile';
  private readonly profilePasswordUrl = '/api/profile/password';
  private readonly logoutUrl = '/api/logout';

  constructor(readonly httpClient: HttpClient) {}

  updateUserData(userUpdatedData: UserData): Observable<UserData> {
    const token = localStorage.getItem('Token');
    const body = { email: userUpdatedData.email, name: userUpdatedData.name };
    return this.httpClient.put(this.profileUrl, body, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  updatePassword(newPassword: string): Observable<object> {
    const token = localStorage.getItem('Token');
    const body = { password: newPassword };
    return this.httpClient.put(this.profilePasswordUrl, body, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  logOut(): Observable<object> {
    const token = localStorage.getItem('Token');
    return this.httpClient.delete(this.logoutUrl, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }
}
