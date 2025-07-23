import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import { MenuRoleDTO } from '../../declarations/interfaces/DTOs/menuRole.dto';
import { CreateMenuRoleDTO } from '../../declarations/interfaces/DTOs/createmenuRole.dto';
import { RoleDTO } from '../../declarations/interfaces/DTOs/role.dto';

@Injectable({
  providedIn: 'root'
})
export class MenuRoleService {

  private baseUrl: string = `${environment.ENV_NEW_GAS_URL}/modernMenuRole`;
  private headers = new HttpHeaders({ 'Content-Type': 'application/json' });



  constructor(private http: HttpClient) { }

  getAllMenuRoles(): Observable<MenuRoleDTO[]> {
    return this.http.get<MenuRoleDTO[]>(`${this.baseUrl}/listMenuRoles`, { headers: this.headers })
      .pipe(catchError(error => this.handleError(error, 'Error obteniendo todos los MenuRoles')));
  }

  getMenuRoleById(id: number): Observable<MenuRoleDTO> {
    return this.http.get<MenuRoleDTO>(`${this.baseUrl}/searchById/${id}`, { headers: this.headers })
      .pipe(catchError(error => this.handleError(error, 'Error obteniendo MenuRole por ID')));
  }

  createMenuRole(menuRole: MenuRoleDTO): Observable<MenuRoleDTO> {
    return this.http.post<MenuRoleDTO>(`${this.baseUrl}/create`, menuRole, { headers: this.headers })
      .pipe(catchError(error => this.handleError(error, 'Error creando MenuRole')));
  }

  createMenuRoleList(menuRoles: CreateMenuRoleDTO[]): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/createList`, menuRoles, { headers: this.headers })
      .pipe(catchError(error => this.handleError(error, 'Error creando múltiples MenuRole')));
  }

  updateMenuRole(id: number, menuRole: MenuRoleDTO): Observable<MenuRoleDTO> {
    return this.http.put<MenuRoleDTO>(`${this.baseUrl}/updateById/${id}`, menuRole, { headers: this.headers })
      .pipe(catchError(error => this.handleError(error, 'Error actualizando MenuRole')));
  }


  deleteMenuRole(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/deleteById/${id}`, { headers: this.headers })
      .pipe(catchError(error => this.handleError(error, 'Error eliminando MenuRole')));
  }

  deleteByMenusAndRole(idRole: number, idMenus: number[]): Observable<string> {
    const body = { idRole, idMenus };
    return this.http.post<string>(`${this.baseUrl}/deleteByMenusAndRole`, body, { headers: this.headers })
      .pipe(catchError(error => this.handleError(error, 'Error eliminando por menús y rol')));
  }


  findByTipoAplicacion(tipoAplicacion: string): Observable<MenuRoleDTO[]> {
    return this.http.get<MenuRoleDTO[]>(`${this.baseUrl}/findByApplicationType?tipoAplicacion=${tipoAplicacion}`, { headers: this.headers })
      .pipe(catchError(error => this.handleError(error, 'Error filtrando por tipo de aplicación')));
  }

  findMenusByUnit(idUnidad: number): Observable<MenuRoleDTO[]> {
    return this.http.get<MenuRoleDTO[]>(`${this.baseUrl}/findMenusByUnit/${idUnidad}`, { headers: this.headers })
      .pipe(catchError(error => this.handleError(error, 'Error obteniendo menús por unidad')));
  }

  findMenusByRoleAndApplication(idRole: number, idApplication: number): Observable<MenuRoleDTO[]> {
    const params = new HttpParams()
      .set('idRole', idRole)
      .set('idApplication', idApplication);

    return this.http.get<MenuRoleDTO[]>(`${this.baseUrl}/findMenusAndRolesByIdRoleAndIdApp`, {
      headers: this.headers,
      params
    }).pipe(
      catchError(error => this.handleError(error, 'Error obteniendo menús por rol y aplicación'))
    );
  }

  findRolesByApplication(idApplication: number): Observable<RoleDTO[]> {
    return this.http.get<RoleDTO[]>(`${this.baseUrl}/findRolesByApplication/${idApplication}`, { headers: this.headers })
      .pipe(
        catchError(error => this.handleError(error, 'Error obteniendo roles por aplicación'))
      );
  }

  findMenusByIdRole(idRole: number): Observable<MenuRoleDTO[]> {
  const params = new HttpParams().set('idRole', idRole);

  return this.http.get<MenuRoleDTO[]>(`${this.baseUrl}/findMenusByIdRole`, {
    headers: this.headers,
    params
  }).pipe(
    catchError(error => this.handleError(error, 'Error obteniendo menús por ID de rol'))
  );
}




  testConnection(): Observable<string> {
    return this.http.get(`${this.baseUrl}/test`, { responseType: 'text' })
      .pipe(catchError(error => this.handleError(error, 'Error en endpoint de prueba')));
  }

  private handleError(error: any, message: string) {
    console.error(message, error);
    return throwError(() => new Error(message));
  }
}

