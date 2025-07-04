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

  searchMenusByName(name: string): Observable<MenuDTO[]> {
    return this.http.get<MenuDTO[]>(`${this.baseUrl}/search?name=${name}`, { headers: this.headers }).pipe(
      catchError(error => this.handleError(error, 'Error buscando menús por nombre'))
    );
  }

  getMenusByUser(idAplicacion: number, username: string, idUnidad: number): Observable<MenuDTO[]> {
    return this.http.get<MenuDTO[]>(`${this.baseUrl}/findMenusByUsername?idAplicacion=${idAplicacion}&username=${username}&idUnidad=${idUnidad}`, { headers: this.headers }).pipe(
      catchError(error => this.handleError(error, 'Error obteniendo menús por usuario y aplicación'))
    );
  }

  getMenusByUsernameAndCodeApp(codigoApp: string, username: string, idUnidad: number): Observable<MenuDTO[]> {
    return this.http.get<MenuDTO[]>(`${this.baseUrl}/findMenusByUsernameByCodeApp?codigoApp=${codigoApp}&username=${username}&idUnidad=${idUnidad}`, { headers: this.headers }).pipe(
      catchError(error => this.handleError(error, 'Error obteniendo menús por usuario y código de aplicación'))
    );
  }

  getMenusWithUnits(): Observable<MenuDTO[]> {
    return this.http.get<MenuDTO[]>(`${this.baseUrl}/listMenusWithUnits`, { headers: this.headers }).pipe(
      catchError(error => this.handleError(error, 'Error obteniendo menús con unidades'))
    );
  }

  getMenuWithUnitsById(idMenu: number): Observable<MenuDTO> {
    return this.http.get<MenuDTO>(`${this.baseUrl}/findMenusByUnits/${idMenu}`, { headers: this.headers }).pipe(
      catchError(error => this.handleError(error, 'Error obteniendo menú con unidades'))
    );
  }

  getMenusWithUnitsByApplicationId(idApplication: number): Observable<MenuDTO[]> {
    return this.http.get<MenuDTO[]>(`${this.baseUrl}/findMenusBy/${idApplication}`, { headers: this.headers }).pipe(
      catchError(error => this.handleError(error, 'Error obteniendo menús con unidades por ID de aplicación'))
    );
  }

  getMenusWithUnitsByIdApplicationByUsername(idApplication: number, username: string): Observable<MenuDTO[]> {
    return this.http.get<MenuDTO[]>(`${this.baseUrl}/findMenusByAppAndUsername/${idApplication}/${username}`, { headers: this.headers }).pipe(
      catchError(error => this.handleError(error, 'Error obteniendo menús con unidades por usuario y aplicación'))
    );
  }

  getMenusByUserWithoutUnit(idAplicacion: number, username: string): Observable<MenuDTO[]> {
    return this.http.get<MenuDTO[]>(`${this.baseUrl}/findMenusSubMenusWithUnits/${idAplicacion}/${username}`, { headers: this.headers }).pipe(
      catchError(error => this.handleError(error, 'Error obteniendo menús sin unidad por usuario y aplicación'))
    );
  }

  getMenusByUserWithoutUnitByCodeApp(codigoApp: string, username: string): Observable<MenuDTO[]> {
    return this.http.get<MenuDTO[]>(`${this.baseUrl}/findMenusSubMenusWithUnitsByCodeApp/${codigoApp}/${username}`, { headers: this.headers }).pipe(
      catchError(error => this.handleError(error, 'Error obteniendo menús sin unidad por usuario y código de aplicación'))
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

