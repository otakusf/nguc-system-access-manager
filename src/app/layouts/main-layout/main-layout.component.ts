import { Component, ContentChild, Inject, TemplateRef } from '@angular/core';
import { MenuComponent } from "../../components/menu/menu.component";
import { Router, RouterOutlet } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { SelectChangeEvent, SelectModule } from 'primeng/select';
import { UnitInfoService } from '../../services/unit-info/unit-info.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MenuDTO } from '../../declarations/dto/MenuDTO';
import { GaurdLoadingService } from '../../services/guard-loading/gaurd-loading.service';
import { DialogModule } from 'primeng/dialog';
import { ActivityService } from '../../services/activity/activity.service';
import { UserInfoService } from '../../services/user-info/user-info.service';
import { NaturalPersonDTO } from 'nguc-person-domain';
import { RoleDTO } from '../../declarations/dto/RoleDTO';
import { AuthService } from '../../services/auth/auth.service';
import { MenuService } from '../../services/menu/menu.service';
import { ToastModule } from 'primeng/toast';
import { DrawerModule } from 'primeng/drawer';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { LayoutService } from '../../services/layout/layout.service';

@Component({
  selector: 'main-layout',
  standalone: true,
  imports: [
    ToastModule,
    RouterOutlet,
    ButtonModule,
    SelectModule,
    CommonModule,
    FormsModule,
    MenuComponent,
    DrawerModule,
    DialogModule
  ],
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.scss'
})
export class MainLayoutComponent {

  // units:UnitDTO[];

  menu: MenuDTO[] | undefined = undefined;
  person: NaturalPersonDTO | undefined = undefined;
  roles: RoleDTO[] | undefined = undefined;

  visible = false;

  drawerTheme = {
    background: '{panel.background}',
  }



  constructor(
    readonly menuService: MenuService,
    readonly guardLoadingService: GaurdLoadingService,
    readonly activityService: ActivityService,
    readonly router: Router,
    readonly unitInfoService: UnitInfoService,
    readonly userInfoService: UserInfoService,
    readonly authService: AuthService,
    private breakpointObserver: BreakpointObserver,
    readonly layoutService: LayoutService,
    @Inject('environment') readonly environment: any,
  ) {
    // This shouldn't change while the user interacts,
    // so it should be fine just reading the signal.
    // Update: 16/04/2025
    //    Turns out the menu actually changes as the user interacts with it... balls.
    // this.menu = this.menuService.menu();
    this.person = this.userInfoService.naturalPerson();
    this.roles = this.menuService.roles();
  }

  ngOnInit() {
    this.breakpointObserver.observe([
      Breakpoints.Small,
    ]).subscribe(result => {

      console.log(result)
      if (result.breakpoints[Breakpoints.Small]) {
        this.visible = false
      }
    });
  }


  changeCurrentUnit(event: SelectChangeEvent) {
    this.unitInfoService.setCurrentUnit(event.value);
  }

  closeActivityWarning() {
    // We only have to close the modal, the global listeners
    // will reset the timer
    this.activityService.setShowActivityWarning(false);
  }


  logOut() {
    console.log("closing")
    this.authService.cleanSession()
    this.authService.endSession();
  }


}
