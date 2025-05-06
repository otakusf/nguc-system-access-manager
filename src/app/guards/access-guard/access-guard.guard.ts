import { inject } from '@angular/core';
import { CanActivateChildFn, Router } from '@angular/router';
import { GASService } from '../../services/gas/gas.service';
import { catchError, forkJoin, map, of, throwError } from 'rxjs';
import { UnitInfoService } from '../../services/unit-info/unit-info.service';
import { MenuDTO } from '../../declarations/dto/MenuDTO';
import { GaurdLoadingService } from '../../services/guard-loading/gaurd-loading.service';
import { AuthService } from '../../services/auth/auth.service';
import { ErrorPageService } from '../../services/error-page/error-page.service';
import { MenuService } from '../../services/menu/menu.service';
import { TokenRenewService } from '../../services/token-renew/token-renew.service';

export const accessGuard: CanActivateChildFn = (childRoute, state) => {

  const router = inject(Router);
  const gasService = inject(GASService);
  const menuService = inject(MenuService);
  const unitInfoService = inject(UnitInfoService);
  const guardLoadingService= inject(GaurdLoadingService);
  const authService = inject(AuthService);
  const errorPageService = inject(ErrorPageService);

  guardLoadingService.setAccessLoading(true);

  let childUrl = childRoute.routeConfig!.path!;

  if (!childUrl.startsWith('/'))
    childUrl =  `/${childUrl}`;


  let email = authService.getUserName()+"@ucuenca.edu.ec";

  // If is the first time loading the app, we must fetch the menu,
  // we'll use a service to cache it and allow the layout to use it
  if (!menuService.allowedRoutes()){

    let menuRequest = gasService.fetchMenuByCode(email).pipe(
      catchError(error => {
        
        if (error.status == 404)
          errorPageService.setErrorMsg('Tu usuario no tiene acceso a este aplicativo')
        

        if (error.status == 500)
          errorPageService.setErrorMsg('Hubo un error en el servidor')

        return throwError(() => error);
      }));

    let rolesRequest = gasService.fetchRolesByCode(email).pipe(
      catchError(error => {
        
        if (error.status == 404)
          errorPageService.setErrorMsg('Tu usuario no tiene acceso a este aplicativo')

        if (error.status == 500)
          errorPageService.setErrorMsg('Hubo un error en el servidor')

        return throwError(() => error);
      }));

    return forkJoin({
      menu: menuRequest,
      roles: rolesRequest
    }).pipe( 
      map((res)=>{
        // routes from the GAS also represent where is the user allowed to navigate
        let routesList = res.menu.map((menu)=>{
          
          // just to check if where the user wants to go for the first time needs units
          if (childUrl.includes(menu.ruta) && menu.unit && menu.unit.length>0){
            unitInfoService.setUnitList(menu.unit);

            // I dont like nested ifs :''c 
            if(menu.unit.length==1)
              unitInfoService.setCurrentUnit(menu.unit[0]);
          }

          // this recursive function returns a flat array with allowed routes
          return handleMenuRoutes('',menu);
        })

        // yes, flaten again the routes anbd put them on a set for cache
        let allowedRoutes = new Set(routesList.flat());

        menuService.setRoles(res.roles);
        menuService.setMenu(res.menu);
        menuService.setAllowedRoutes(allowedRoutes);
        guardLoadingService.setAccessLoading(false);

        console.log(allowedRoutes);
        // Now we have the information to check if we should allow the route
        if (allowedRoutes.has(childUrl))
          return true

        errorPageService.setErrorMsg('Tu usuario no tiene accesso a la ruta solicitada')
        return false
    }),
    catchError((error) => {
        // If there is an error, like no access or roken invalid or something we better just return false
        console.log("error");
        console.log(error);
        guardLoadingService.setAccessLoading(false);
        router.navigate(['/error'])
        return of(false); // Deny access
    }))

  }

  guardLoadingService.setAccessLoading(false);
  // If we already fetched all the menu, we can use the cache
  return of(menuService.allowedRoutes()!.has(childUrl));
};

function handleMenuRoutes(base:string,menu: MenuDTO) : string[]{


  if (base.endsWith('/'))
    base = base.slice(0,-1);
    
  let menuRoute = menu.ruta;

  if (!menuRoute)
    menuRoute = '';

  if (menuRoute.startsWith('/'))
      menuRoute = menuRoute.slice(1);

  let newBase = `${base}/${menuRoute}`;
  
  if (!menu.subMenus || (menu.subMenus.length == 0)){
    return [newBase];
  }

  let subRoutes = menu.subMenus.map((subMenu)=>{
    // Good old recursion
    // UPDATE: We have to ignore the paret menu route.
    //         Just send an empty string instead
    return handleMenuRoutes('',subMenu);
  })

  return subRoutes.flat();
}