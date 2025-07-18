import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import { UserDTO } from '../../declarations/interfaces/DTOs/user.dto';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class UsersService {
  private baseUrl: string = `${environment.ENV_MS_USER_BASE_URL}/accounts`;
  // private baseUrl: string = '/ms/users/api/accounts';


  constructor(private http: HttpClient) { }

  getUserByEmail(email: string): Observable<UserDTO> {
    const params = new HttpParams().set('email', email);
    return this.http.get<UserDTO>(`${this.baseUrl}/getUser`, { params }).pipe(
      catchError(err => {
        console.error('Error fetching user', err);
        return throwError(() => new Error('Failed to fetch user'));
      })
    );
  }
}



