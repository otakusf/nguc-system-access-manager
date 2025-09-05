import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { catchError, Observable, throwError } from 'rxjs';
import { TypeUnitDTO } from '../../declarations/interfaces/DTOs/typeUnit.dto';

@Injectable({
  providedIn: 'root'
})
export class TypeUnitService {
  private baseUrl: string = `${environment.ENV_NEW_GAS_URL}/modernTypeUnit`;
  private headers = new HttpHeaders({ 'Content-Type': 'application/json' });


  constructor(private http: HttpClient) { }

  getAllTypeUnits(): Observable<TypeUnitDTO[]> {
    return this.http.get<TypeUnitDTO[]>(`${this.baseUrl}/list`, { headers: this.headers })
      .pipe(catchError(error => this.handleError(error, 'Error obteniendo tipos de unidad')));
  }
   
   private handleError(error: any, message: string) {
      console.error(message, error);
      return throwError(() => new Error(message));
    }

}
