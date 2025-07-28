import { Component, Inject, input, output } from '@angular/core';
import { PanelMenuModule } from 'primeng/panelmenu';
import { MenuEntryComponent } from "../menu-entry/menu-entry.component";
import { DividerModule } from 'primeng/divider';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { AvatarModule } from 'primeng/avatar';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { MenuDTO } from '../../declarations/dto/MenuDTO';
import { AccordionModule } from 'primeng/accordion';
import { ButtonModule } from 'primeng/button';
import { NaturalPersonDTO } from 'nguc-person-domain';
import { RoleDTO } from '../../declarations/dto/RoleDTO';
import { PopoverModule } from 'primeng/popover';
import { AuthService } from '../../services/auth/auth.service';
import { MenuService } from '../../services/menu/menu.service';

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [
    PanelMenuModule,
    DividerModule,
    InputTextModule,
    AccordionModule,
    ButtonModule,
    SelectModule,
    AvatarModule,
    ProgressSpinnerModule,
    PopoverModule,
    MenuEntryComponent
  ],
  templateUrl: './menu.component.html',
  styleUrl: './menu.component.scss'
})
export class MenuComponent {


  // Prefer signals over @Input decorator
  parent = input<MenuDTO | undefined>(undefined);
  menu = input<MenuDTO[] | undefined>(undefined);
  person = input<NaturalPersonDTO | undefined>(undefined);
  roles = input<RoleDTO[] | undefined>(undefined);

  onNavigate = output<MenuDTO>();

  searchButtonTheme = {
    root: {
      background: '{panel.background}',
      borderColor: '{panel.background}',
      shadow: 'none'
    }
  }

  constructor(
    readonly authSevice: AuthService,
    readonly menuService: MenuService,
    @Inject('environment') readonly environment: any

  ) { }

  get photoUrl() {

    let baseUrl: string = this.environment.ENV_API_ALFRESCO;
    if (baseUrl.endsWith('/'))
      baseUrl = baseUrl.slice(0, -1);

    return `${baseUrl}/documentos/download/${this.person()?.photoId}`;
  }

  get avatarLabel() {
    // For the label take the first leter of the first firstName
    return this.person()?.firstName.split(' ')[0][0];
  }

  get roleString() {
    if (!this.roles())
      return ''

    let roleNamesArray = this.roles()!.map((role) => {
      return role.nombre
    })
    return roleNamesArray?.join(' - ')
  }

  backMenu() {
    this.menuService.popMenu()
  }

  logOut() {
    this.authSevice.cleanSession();
    this.authSevice.endSession();

     window.location.href = this.environment.ENV_LOGOUT_URL;
  }


}
