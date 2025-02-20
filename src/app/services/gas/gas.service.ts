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

  fetchMenuById(userName: string): Observable<MenuDTO[]>{
    return this.http.get<MenuDTO[]>(`${this.baseURL}/modernMenu/findMenusSubMenusWithUnits/${this.appId}/${userName}`)
  }

  fetchRolesById(userName: string): Observable<RoleDTO[]>{
    return this.http.get<RoleDTO[]>(`${this.baseURL}/modernUserRoleUnit/findRolesByApplicationAndUsername?idApplication=${this.appId}&username=${userName}`)
  }

  fetchMenuByCode(userName: string): Observable<MenuDTO[]>{
    return this.http.get<MenuDTO[]>(`${this.baseURL}/modernMenu/findMenusSubMenusWithUnitsByCodeApp/${this.appCode}/${userName}`)
  }

  fetchRolesByCode(userName: string): Observable<RoleDTO[]>{
    return this.http.get<RoleDTO[]>(`${this.baseURL}/modernUserRoleUnit/findRolesByCodeAppAndUsername?codigoApp=${this.appCode}&username=${userName}`)
  }

  
}
