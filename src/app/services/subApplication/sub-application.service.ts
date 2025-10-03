import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { SubApplicationDTO } from '../../declarations/interfaces/DTOs/subApplications.dto';

@Injectable({
  providedIn: 'root'
})
export class SubApplicationService {

  private baseUrl: string = `${environment.ENV_NEW_GAS_URL}/modernSubApplication`;
  private headers = new HttpHeaders({ 'Content-Type': 'application/json' });

  constructor(private http: HttpClient) { }

  getAllSubApplications(): Observable<SubApplicationDTO[]> {
    return this.http.get<SubApplicationDTO[]>(`${this.baseUrl}/listSubApplications`);
  }

  getSubApplicationById(id: number): Observable<SubApplicationDTO> {
    return this.http.get<SubApplicationDTO>(`${this.baseUrl}/searchById/${id}`);
  }

}
