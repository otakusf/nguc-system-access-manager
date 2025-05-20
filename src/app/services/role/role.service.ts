import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import { RoleDTO } from '../../declarations/dto/RoleDTO';

@Injectable({
  providedIn: 'root'
})
export class RoleService {
  private baseUrl: string = `${environment.ENV_NEW_GAS_URL}/modernMenu`;
  private headers = new HttpHeaders({ 'Content-Type': 'application/json' });
  constructor(private http: HttpClient) {}


   // Listar todos los roles
  getAllRoles(): Observable<RoleDTO[]> {
    return this.http.get<RoleDTO[]>(`${this.baseUrl}/listRoles`, { headers: this.headers })
      .pipe(catchError(error => this.handleError(error, 'Error obteniendo roles')));
  }

  // Obtener un rol por ID
  getRoleById(id: number): Observable<RoleDTO> {
    return this.http.get<RoleDTO>(`${this.baseUrl}/searchById/${id}`, { headers: this.headers })
      .pipe(catchError(error => this.handleError(error, 'Error obteniendo rol por ID')));
  }

  // Crear un rol
  createRole(role: RoleDTO): Observable<RoleDTO> {
    return this.http.post<RoleDTO>(`${this.baseUrl}/create`, role, { headers: this.headers })
      .pipe(catchError(error => this.handleError(error, 'Error creando rol')));
  }

  // Actualizar un rol
  updateRole(id: number, role: RoleDTO): Observable<RoleDTO> {
    return this.http.put<RoleDTO>(`${this.baseUrl}/update/${id}`, role, { headers: this.headers })
      .pipe(catchError(error => this.handleError(error, 'Error actualizando rol')));
  }

  // Eliminar un rol
  deleteRole(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/deleteById/${id}`, { headers: this.headers })
      .pipe(catchError(error => this.handleError(error, 'Error eliminando rol')));
  }

  // Endpoint de prueba
  testConnection(): Observable<string> {
    return this.http.get(`${this.baseUrl}/test`, { responseType: 'text' })
      .pipe(catchError(error => this.handleError(error, 'Error en endpoint de prueba')));
  }

  // Manejo centralizado de errores
  private handleError(error: any, message: string) {
    console.error(message, error);
    return throwError(() => new Error(message));
  }
}

