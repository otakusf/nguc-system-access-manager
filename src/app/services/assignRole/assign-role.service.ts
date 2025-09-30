import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AssignRoleDTO } from '../../declarations/interfaces/DTOs/assignRole.dto';

@Injectable({
  providedIn: 'root'
})
export class AssignRoleService {

   private baseUrl: string = `${environment.ENV_NEW_GAS_URL}/moderAssignRole`;
  private headers = new HttpHeaders({ 'Content-Type': 'application/json' });

  constructor(private http: HttpClient) { }

  createAssignRole(assignRole: AssignRoleDTO): Observable<AssignRoleDTO> {
    return this.http.post<AssignRoleDTO>(`${this.baseUrl}/create`, assignRole);
  }

  deleteAssignRole(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/deleteById/${id}`);
  }

  getListRolesByApplication(idApplication: number): Observable<AssignRoleDTO[]> {
    return this.http.get<AssignRoleDTO[]>(`${this.baseUrl}/listRoleByApplication/${idApplication}`);
  }

}
