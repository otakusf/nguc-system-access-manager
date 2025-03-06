import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';
import { ApplicationDTO } from '../../declarations/interfaces/DTOs/application.dto';
import { Application } from '../../declarations/interfaces/models/application';

@Injectable({
  providedIn: 'root'
})
export class ApplicationService {
  private baseUrl: string = `${environment.ENV_NEW_GAS_URL}/modernApplication`;
  private headers = new HttpHeaders({ 'Content-Type': 'application/json' });

  constructor(private http: HttpClient) { }

  // Obtener todas las aplicaciones
  getAllApplications(): Observable<ApplicationDTO[]> {
    return this.http.get<ApplicationDTO[]>(`${this.baseUrl}/listApplications`, { headers: this.headers }).pipe(
      catchError(error => {
        console.error('Error en getAllApplications', error);
        return throwError(() => new Error('Error obteniendo aplicaciones'));
      })
    );
  }

  

  // Obtener una aplicación por id
  getApplicationById(id: number): Observable<ApplicationDTO> {
    return this.http.get<ApplicationDTO>(`${this.baseUrl}/searchById/${id}`, { headers: this.headers }).pipe(
      catchError(error => {
        console.error('Error en searchById', error);
        return throwError(() => new Error('Error obteniendo aplicación por id'));
      })
    );
  }

  createApplication(application: ApplicationDTO): Observable<ApplicationDTO> {
    return this.http.post<ApplicationDTO>(`${this.baseUrl}/create`, application, { headers: this.headers }).pipe(
      catchError(error => {
        console.error('Error en create', error);
        return throwError(() => new Error('Error creando aplicación'));
      })
    );
  }

  updateApplication(id: number, application: ApplicationDTO): Observable<ApplicationDTO> {
    return this.http.put<ApplicationDTO>(`${this.baseUrl}/updateById/${id}`, application, { headers: this.headers }).pipe(
      catchError(error => {
        console.error('Error en updateById', error);
        return throwError(() => new Error('Error actualizando aplicación'));
      })
    );
  }


  deleteApplication(id: number): Observable<string> {
    return this.http.delete<string>(`${this.baseUrl}/deleteById/${id}`, { headers: this.headers }).pipe(
      catchError(error => {
        console.error('Error en delete', error);
        return throwError(() => new Error('Error eliminando aplicación'));
      })
    );
  }


  searchApplications(nombre?: string, codigoApp?: string): Observable<ApplicationDTO[]> {
    let queryParams = [];
    if (nombre) queryParams.push(`nombre=${nombre}`);
    if (codigoApp) queryParams.push(`codigoApp=${codigoApp}`);
    const queryString = queryParams.length ? `?${queryParams.join('&')}` : '';
    return this.http.get<ApplicationDTO[]>(`${this.baseUrl}/search/nameOrCode${queryString}`, { headers: this.headers }).pipe(
      catchError(error => this.handleError (error, 'Erros eliminando aplicacion'))
    );
  }

  getAppAndSubApps(idAplicacion: number): Observable<ApplicationDTO> {
    return this.http.get<ApplicationDTO>(`${this.baseUrl}/findAppAndSubApps/${idAplicacion}`, { headers: this.headers }).pipe(
      catchError(error => this.handleError(error, 'Error obteniendo aplicación y subaplicaciones'))
    );
  }

  getAppByCode(codigoApp: string): Observable<ApplicationDTO> {
    return this.http.get<ApplicationDTO>(`${this.baseUrl}/findAppByCode/${codigoApp}`, { headers: this.headers }).pipe(
      catchError(error => this.handleError(error, 'Error obteniendo aplicación por código'))
    );
  }

  // Manejo de errores centralizado
  private handleError(error: any, message: string) {
    console.error(message, error);
    return throwError(() => new Error(message));
  }
}
