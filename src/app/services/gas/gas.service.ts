import { HttpClient } from '@angular/common/http';
import { Inject, Injectable} from '@angular/core';
import { Observable } from 'rxjs';
import { MenuDTO } from '../../declarations/dto/MenuDTO';
import { RoleDTO } from '../../declarations/dto/RoleDTO';

@Injectable({
  providedIn: 'root'
})
export class GASService {

  private readonly baseURL: string;
  appId: number;
  appCode: string;

  constructor(private readonly http: HttpClient, @Inject('environment') private readonly env: any) {
    this.baseURL = this.env.ENV_NEW_GAS_URL;
    this.appId= this.env.ENV_APP_ID;
    this.appCode= this.env.ENV_APP_CODE;
    
    // This way we ensure a consistent path managing
    if (this.baseURL.endsWith('/'))
      this.baseURL = this.baseURL.slice(0,-1);
  }

  fetchMenuById(email: string): Observable<MenuDTO[]>{
    return this.http.get<MenuDTO[]>(`${this.baseURL}/modernMenu/findMenusSubMenusWithUnits/${this.appId}/${email}`)
  }


  fetchRolesById(email: string): Observable<RoleDTO[]>{
    return this.http.get<RoleDTO[]>(`${this.baseURL}/modernUserRoleUnit/findRolesByApplicationAndEmail?idApplication=${this.appId}&email=${email}`)
  }

  fetchMenuByCode(email: string): Observable<MenuDTO[]>{
    return this.http.get<MenuDTO[]>(`${this.baseURL}/modernMenu/findMenusSubMenusWithUnitsByCodeApp/${this.appCode}/${email}`)
  }

  fetchRolesByCode(email: string): Observable<RoleDTO[]>{
    return this.http.get<RoleDTO[]>(`${this.baseURL}/modernUserRoleUnit/findRolesByCodeAppAndEmail?codigoApp=${this.appCode}&email=${email}`)
  }

  
}
