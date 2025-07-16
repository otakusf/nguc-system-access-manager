import { ExtraOptions, RouterModule, Routes } from '@angular/router';
import { MainLayoutComponent } from './layouts/main-layout/main-layout.component';
import { accessGuard } from './guards/access-guard/access-guard.guard';
import { SsoCallbackComponent } from './pages/sso-callback/sso-callback/sso-callback.component';
import { authGuard } from './guards/auth-guard/auth-guard.guard';
import { ErrorComponent } from './pages/error/error/error.component';
import { ApplicationComponent } from './pages/application/application.component';
import { MenusComponent } from './pages/menus/menus.component';
import { MenuRoleComponent } from './pages/menu-role/menu-role.component';
import { RoleComponent } from './pages/role/role.component';
import { AssignMenuComponent } from './components/assign-menu/assign-menu.component';
import { AccessUsersComponent } from './pages/access-users/access-users.component';
import { AssignUsersComponent } from './components/assign-users/assign-users.component';
import { NgModule } from '@angular/core';

const routerOptions: ExtraOptions = {
    anchorScrolling: 'enabled',
    useHash:true
};

export const routes: Routes = [

  {
    path: '',
    component: MainLayoutComponent, // Use layout component
    // Descomentar para menus
    canActivateChild: [authGuard, accessGuard],
    children: [
      // this path redirects the root page to another one, dont forget to
      // configure a proper path
      {
        path: '',
        redirectTo: 'application',
        pathMatch: 'full'
      },
      {
        path: 'application',
        component: ApplicationComponent
      },
      {
        path: 'asignacionRoles',
        component: AssignUsersComponent
      },
      {
        path: 'menu/:idApplication',
        component: MenusComponent
      },
      {
        path: 'role/:idApplication',
        component: RoleComponent
      },
      {
        path: 'role/:idRole/assign-menu',
        component: AssignMenuComponent
      },
      {
        path: 'accesoUsuarios',
        component: AccessUsersComponent
      },
      {
        path: 'gestionMenuRole',
        component: MenuRoleComponent
      }


    ]
  },
  {
    path: 'error',
    component: ErrorComponent
  },
  {
    path: 'sso_callback',
    component: SsoCallbackComponent
  },
  { path: '**', redirectTo: '/error', pathMatch: 'full' },
];

@NgModule({
    imports: [RouterModule.forRoot(routes, routerOptions)],
    exports: [RouterModule]
  })
  export class AppRoutingModule { }
