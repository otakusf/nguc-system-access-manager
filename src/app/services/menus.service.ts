import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import { MenuDTO } from '../declarations/interfaces/DTOs/menu.dto';
import { ApplicationMenusDTO } from '../declarations/interfaces/DTOs/applicationMenus.dto';

@Injectable({
  providedIn: 'root'
})
export class MenusService {
  private baseUrl: string = `${environment.ENV_NEW_GAS_URL}/modernMenu`;
  private headers = new HttpHeaders({ 'Content-Type': 'application/json' });
  constructor(private http: HttpClient) { }

  getAllMenus(): Observable<MenuDTO[]> {
    return this.http.get<MenuDTO[]>(`${this.baseUrl}/listMenu`, { headers: this.headers }).pipe(
      catchError(error => this.handleError(error, 'Error obteniendo menús'))
    );
  }

  getMenuById(id: number): Observable<MenuDTO> {
    return this.http.get<MenuDTO>(`${this.baseUrl}/searchById/${id}`, { headers: this.headers }).pipe(
      catchError(error => this.handleError(error, 'Error obteniendo menú por ID'))
    );
  }

  createMenu(menu: MenuDTO): Observable<MenuDTO> {
    return this.http.post<MenuDTO>(`${this.baseUrl}/create`, menu, { headers: this.headers }).pipe(
      catchError(error => this.handleError(error, 'Error creando menú'))
    );
  }

  updateMenu(id: number, menu: MenuDTO): Observable<MenuDTO> {
    return this.http.put<MenuDTO>(`${this.baseUrl}/updateById/${id}`, menu, { headers: this.headers }).pipe(
      catchError(error => this.handleError(error, 'Error actualizando menú'))
    );
  }

  deleteMenu(id: number): Observable<string> {
    return this.http.delete<string>(`${this.baseUrl}/deleteById/${id}`, { headers: this.headers }).pipe(
      catchError(error => this.handleError(error, 'Error eliminando menú'))
    );
  }

  getMenusAndSubMenusByApplication(idApplication: number): Observable<MenuDTO[]> {
    return this.http.get<MenuDTO[]>(`${this.baseUrl}/findMenusWithSubMenus/${idApplication}`)
      .pipe(
        catchError(error => {
          console.error('Error obteniendo menús y submenús:', error);
          return throwError(() => new Error('No se pudieron obtener los menús.'));
        })
      );
  }

  getApplicationsWithMenus(): Observable<ApplicationMenusDTO[]> {
    return this.http.get<ApplicationMenusDTO[]>(`${this.baseUrl}/findApplicationsWithMenus`)
      .pipe(
        catchError(error => {
          console.error('Error obteniendo aplicaciones con sus menús:', error);
          return throwError(() => new Error('No se pudieron obtener las aplicaciones con menús.'));
        })
      );
  }

  private handleError(error: any, message: string) {
    console.error(message, error);
    return throwError(() => new Error(message));
  }
}

