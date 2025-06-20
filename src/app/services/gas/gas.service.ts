import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { MenuDTO } from '../../declarations/dto/MenuDTO';
import { RoleDTO } from '../../declarations/dto/RoleDTO';

@Injectable({
  providedIn: 'root'
})
export class GASService {

  private readonly baseURL: string;
  appCode: string;

  constructor(private readonly http: HttpClient, @Inject('environment') private readonly env: any) {
    this.baseURL = this.env.ENV_NEW_GAS_URL;
    this.appCode = this.env.ENV_APP_CODE;

    // This way we ensure a consistent path managing
    if (this.baseURL.endsWith('/'))
      this.baseURL = this.baseURL.slice(0, -1);
  }

  fetchMenuByCode(email: string): Observable<MenuDTO[]> {
    return this.http.get<MenuDTO[]>(`${this.baseURL}/modernMenu/findMenusSubMenusWithUnitsByCodeApp/${this.appCode}/${email}`)
      .pipe(
        tap((menus) => {
          menus.forEach(this.cleanMenu, this)
        }
        )
      )
  }

  private cleanMenu(menu: MenuDTO) {
    if (menu.ruta)
      menu.ruta = menu.ruta.trim()

    if (menu.subMenus && menu.subMenus.length > 0)
      menu.subMenus.forEach(this.cleanMenu, this)
  }

  fetchRolesByCode(email: string): Observable<RoleDTO[]> {
    return this.http.get<RoleDTO[]>(`${this.baseURL}/modernUserRoleUnit/findRolesByCodeAppAndEmail?codigoApp=${this.appCode}&email=${email}`)
  }
}
