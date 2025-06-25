import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import { UserDTO } from '../../declarations/interfaces/DTOs/user.dto';

@Injectable({
  providedIn: 'root'
})
export class UsersService {
  private baseUrl: string = `${environment.ENV_MS_USER_BASE_URL}/accounts`;
  private headers = new HttpHeaders({ 'Content-Type': 'application/json' });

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

  

