import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import { UserRoleUnitDTO } from '../../declarations/interfaces/DTOs/userRoleUnit.dto';
import { RoleDTO } from '../../declarations/dto/RoleDTO';
import { ApplicationDTO } from '../../declarations/interfaces/DTOs/application.dto';
import { Role } from '../../declarations/interfaces/models/role';
import { UserDTO } from '../../declarations/interfaces/DTOs/user.dto';
import { Unit } from '../../declarations/interfaces/models/unit';
import { MenuDTO } from '../../declarations/interfaces/DTOs/menu.dto';
import { UserRoleUnitRequestDTO } from '../../declarations/interfaces/DTOs/userRoleUnitRequest.dto';
import { ApplicationAssignmentsDTO } from '../../declarations/interfaces/DTOs/applicationAssignments.dto';
import { UnitDTO } from '../../declarations/interfaces/DTOs/unit.dto';

@Injectable({
  providedIn: 'root'
})
export class UserRoleUnitService {
  private baseUrl: string = `${environment.ENV_NEW_GAS_URL}/modernUserRoleUnit`;
  private headers = new HttpHeaders({ 'Content-Type': 'application/json' });

  constructor(private http: HttpClient) { }


  getAll(): Observable<UserRoleUnitDTO[]> {
    return this.http.get<UserRoleUnitDTO[]>(`${this.baseUrl}/list`, { headers: this.headers })
      .pipe(catchError(error => this.handleError(error, 'Error obteniendo user role units')));
  }

  getById(id: number): Observable<UserRoleUnitDTO> {
    return this.http.get<UserRoleUnitDTO>(`${this.baseUrl}/searchById/${id}`, { headers: this.headers })
      .pipe(catchError(error => this.handleError(error, 'Error obteniendo user role unit por ID')));
  }

  create(data: UserRoleUnitDTO): Observable<UserRoleUnitDTO> {
    return this.http.post<UserRoleUnitDTO>(`${this.baseUrl}/create`, data, { headers: this.headers })
      .pipe(catchError(error => this.handleError(error, 'Error creando user role unit')));
  }

  bulkCreate(data: UserRoleUnitDTO[]): Observable<UserRoleUnitDTO[]> {
    return this.http.post<UserRoleUnitDTO[]>(`${this.baseUrl}/bulk-create`, data, { headers: this.headers })
      .pipe(catchError(error => this.handleError(error, 'Error creando múltiples asignaciones')));
  }

  bulkCreateNoValidation(data: UserRoleUnitDTO[]): Observable<UserRoleUnitDTO[]> {
    return this.http.post<UserRoleUnitDTO[]>(`${this.baseUrl}/bulk-create-no-validation`, data, { headers: this.headers })
      .pipe(catchError(error => this.handleError(error, 'Error creando múltiples asignaciones sin validación')));
  }

  update(id: number, data: UserRoleUnitDTO): Observable<UserRoleUnitDTO> {
    return this.http.put<UserRoleUnitDTO>(`${this.baseUrl}/update/${id}`, data, { headers: this.headers })
      .pipe(catchError(error => this.handleError(error, 'Error actualizando user role unit')));
  }

  deleteById(id: number): Observable<string> {
    return this.http.delete<string>(`${this.baseUrl}/deleteById/${id}`, { headers: this.headers })
      .pipe(catchError(error => this.handleError(error, 'Error eliminando user role unit')));
  }

  // findRolesByApp(idApplication: number): Observable<RoleDTO[]> {
  //   return this.http.get<RoleDTO[]>(`${this.baseUrl}/findRolesByIdApplication/${idApplication}`, { headers: this.headers })
  //     .pipe(catchError(error => this.handleError(error, 'Error obteniendo roles por aplicación')));
  // }

  removeRoleAssignment(email: string, idApplication: number, idUnit: number, idRole?: number): Observable<string> {
    let params = new HttpParams()
      .set('email', email)
      .set('idApplication', idApplication)
      .set('idUnit', idUnit);
    if (idRole) {
      params = params.set('idRole', idRole);
    }

    return this.http.delete(`${this.baseUrl}/removeRoleAssignment`, {
      headers: this.headers,
      params,
      responseType: 'text'
    }).pipe(
      catchError(error => this.handleError(error, 'Error eliminando asignación de rol'))
    );
  }

  getAssignmentsByEmail(email: string): Observable<UserRoleUnitDTO[]> {
    return this.http.get<UserRoleUnitDTO[]>(`${this.baseUrl}/assignmentsByEmail`, {
      params: { email },
      headers: this.headers
    }).pipe(catchError(error => this.handleError(error, 'Error obteniendo asignaciones por email')));
  }

  getUsersByRoleAndUnit(idRole: number, idUnit: number): Observable<UserDTO[]> {
    return this.http.get<UserDTO[]>(`${this.baseUrl}/usersByRoleAndUnit`, {
      params: { idRole, idUnit },
      headers: this.headers
    }).pipe(catchError(error => this.handleError(error, 'Error obteniendo usuarios por rol y unidad')));
  }

  getEmailsByApplicationAndRole(idApplication: number, idRole: number): Observable<string[]> {
    return this.http.get<string[]>(`${this.baseUrl}/findEmailsByAppAndRole`, {
      params: { idApplication, idRole },
      headers: this.headers
    }).pipe(catchError(error => this.handleError(error, 'Error obteniendo correos por aplicación y rol')));
  }

  getGroupedAssignments(): Observable<ApplicationAssignmentsDTO[]> {
    return this.http.get<ApplicationAssignmentsDTO[]>(`${this.baseUrl}/groupedAssignments`, { headers: this.headers })
      .pipe(catchError(error => this.handleError(error, 'Error obteniendo asignaciones agrupadas')));
  }

  getUnitsByApplicationAndRole(idApplication: number, idRole: number): Observable<UnitDTO[]> {
    return this.http.get<UnitDTO[]>(`${this.baseUrl}/units/byApplicationAndRole`, {
      params: { idApplication, idRole },
      headers: this.headers
    }).pipe(
      catchError(error => this.handleError(error, 'Error obteniendo unidades por aplicación y rol'))
    );
  }

  getUnitsByAppEmailAndRole(idApp: number, email: string, idRole: number): Observable<UnitDTO[]> {
    return this.http.get<UnitDTO[]>(`${this.baseUrl}/findUnitsByAppEmailAndRole`, {
      params: { idApplication: idApp, email, idRole },
      headers: this.headers
    }).pipe(
      catchError(error => this.handleError(error, 'Error obteniendo unidades por aplicación, email y rol'))
    );
  }

  private handleError(error: any, message: string) {
    console.error(message, error);
    return throwError(() => new Error(message));
  }
}
