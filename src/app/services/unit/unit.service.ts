import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import { UnitDTO } from '../../declarations/interfaces/DTOs/unit.dto';
import { Unit } from '../../declarations/interfaces/models/unit';

@Injectable({
  providedIn: 'root'
})
export class UnitService {
  private baseUrl: string = `${environment.ENV_NEW_GAS_URL}/modernUnit`;
  private headers = new HttpHeaders({ 'Content-Type': 'application/json' });

  constructor(private http: HttpClient) { }

  getAllUnits(): Observable<UnitDTO[]> {
    return this.http.get<UnitDTO[]>(`${this.baseUrl}/listUnit`, { headers: this.headers })
      .pipe(catchError(error => this.handleError(error, 'Error obteniendo las unidades')));
  }

  getUnitById(id: number): Observable<UnitDTO> {
    return this.http.get<UnitDTO>(`${this.baseUrl}/searchById/${id}`, { headers: this.headers })
      .pipe(catchError(error => this.handleError(error, `Error obteniendo la unidad con ID ${id}`)));
  }

  createUnit(unit: Unit): Observable<UnitDTO> {
    return this.http.post<UnitDTO>(`${this.baseUrl}/create`, unit, { headers: this.headers })
      .pipe(catchError(error => this.handleError(error, 'Error creando la unidad')));
  }

  updateUnit(id: number, unit: Unit): Observable<UnitDTO> {
    return this.http.put<UnitDTO>(`${this.baseUrl}/update/${id}`, unit, { headers: this.headers })
      .pipe(catchError(error => this.handleError(error, `Error actualizando la unidad con ID ${id}`)));
  }

  deleteUnit(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/deleteById/${id}`, { headers: this.headers })
      .pipe(catchError(error => this.handleError(error, `Error eliminando la unidad con ID ${id}`)));
  }

  searchUnitByName(nombre: string): Observable<UnitDTO[]> {
    const headers = this.headers.set('nombre', nombre);
    return this.http.get<UnitDTO[]>(`${this.baseUrl}/findByName`, { headers })
      .pipe(catchError(error => this.handleError(error, `Error buscando unidades con nombre "${nombre}"`)));
  }

  testConnection(): Observable<string> {
    return this.http.get(`${this.baseUrl}/test`, { headers: this.headers, responseType: 'text' })
      .pipe(catchError(error => this.handleError(error, 'Error de conexión con el servidor')));
  }

  findBannerIdCodes(ids: number[]): Observable<Unit[]> {
    return this.http.post<Unit[]>(`${this.baseUrl}/findBannerIdCodes`, ids, { headers: this.headers })
      .pipe(catchError(error => this.handleError(error, 'Error buscando unidades con Banner ID')));
  }

  findBannerIdCode(idSgaUnit: number): Observable<Unit> {
    const params = new HttpParams().set('idSgaUnit', idSgaUnit);
    return this.http.get<Unit>(`${this.baseUrl}/findBannerIdCode`, { headers: this.headers, params })
      .pipe(catchError(error => this.handleError(error, 'Error buscando unidad por Banner ID')));
  }

  private handleError(error: any, message: string) {
    console.error(message, error);
    return throwError(() => new Error(message));
  }
}