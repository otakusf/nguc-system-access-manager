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

export const accessGuard: CanActivateChildFn = (childRoute, state) => {

  const router = inject(Router);
  const gasService = inject(GASService);
  const menuService = inject(MenuService);
  const unitInfoService = inject(UnitInfoService);
  const guardLoadingService = inject(GaurdLoadingService);
  const authService = inject(AuthService);
  const errorPageService = inject(ErrorPageService);

  guardLoadingService.setAccessLoading(true);

  let childUrl = childRoute.routeConfig!.path!;

  if (!childUrl.startsWith('/'))
    childUrl = `/${childUrl}`;


  let email = authService.getEmail()

  // If is the first time loading the app, we must fetch the menu,
  // we'll use a service to cache it and allow the layout to use it
  if (!menuService.allowedRoutes()) {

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
      map((res) => {

        // This is stuff we use to be able to build the menu stack properly
        let localMenuPath: number[] = [];
        let setMenuCallback = (menuPath: number[], menu: MenuDTO) => {
          localMenuPath = menuPath

          // check if where the user wants to go for the first time needs a unit
          if (childUrl.includes(menu.ruta) && menu.unit && menu.unit.length > 0) {
            unitInfoService.setUnitList(menu.unit);

            // I dont like nested ifs :''c
            if (menu.unit.length == 1)
              unitInfoService.setCurrentUnit(menu.unit[0]);
          }
        }

        // routes from the GAS also represent where the user is allowed to navigate
        let routesList = res.menu.map((menu, index) => {

          // this recursive function returns a flat array with allowed routes
          // We start with a empty path since its the beggining of the menu pathing
          return handleMenuRoutes('', menu, index, [], childUrl, setMenuCallback);
        })


        // yes, flaten again the routes and put them on a set for cache
        let allowedRoutes = new Set(routesList.flat());

        menuService.setRoles(res.roles);
        menuService.setRootMenu(res.menu);
        menuService.setAllowedRoutes(allowedRoutes);
        guardLoadingService.setAccessLoading(false);

        // Now we have the information to check if we should allow the route
        if (allowedRoutes.has(childUrl) || childUrl == '/') {

          // This is a bit of a journey so bear with me
          // First lets understand what type of "menus" we may have.
          // - A direct link menu, the one where you click and you are routed to another page
          // - A grouping, the one where you click and the submenus are display in an accordion fashion
          // - A grouping that is also a direct link menu. This is a tricky one since is a menu that groups a bunch of submenus but you can also navigate to it
          // The way we handle the latest is that we open another menu layer and we render the direct link as a subroute along the submenus and subgroupings.
          // That means that in our menu stack we have to add the menu as its own parent in order to render the direct link, the subroutes and groupings properly.
          // Now, we want to build the menu stack when the user enters the page so he/she/whatever can interact with the menus normally
          // //
          //
          let currentList = res.menu
          let lvlParity = 1

          localMenuPath.forEach((menuIndex, depthLvl) => {

            let menu = currentList[menuIndex]
            lvlParity++

            // If its the first lvl of the menu and the menu dont have submenus then its
            // a direct link, return the function and the loop will end
            if (menu.url && menu.subMenus && menu.subMenus.length == 0) {
              console.log("direct link")
              lvlParity %= 2
              return;
            }

            // Still just a direct link
            if (!menu.subMenus) {
              lvlParity %= 2
              return
            }

            currentList = menu.subMenus;




            // If its a group only menu then we should go to the next lvl
            // If the parity is 2, we have to render the group as an entry (or as an accordeon) and not as a layer
            if (lvlParity == 2 && menu.subMenus && menu.subMenus.length > 0 && (!menu.url || menu.ruta == '')) {
              console.log('just a group')
              lvlParity %= 2
              return;
            }

            let isGropingPlusDirectLink = menu.subMenus && menu.subMenus.length > 0 && (menu.url || menu.ruta != '')

            // We may have an edge case where the menu could be a grouping+direct_link, but all the subMenus aren't visible so its better to just use it
            // as a direct link for better user experience
            if (isGropingPlusDirectLink && menu.subMenus.filter(sub => sub.menusVisibles).length == 0) {
              lvlParity %= 2
              return;
            }

            // If is a group+direct_link add the menu to the stack
            if (isGropingPlusDirectLink) {
              console.log('add to stack')
              console.log("group+link lvl")
              // Reset the parity so we can handle groups correctly
              lvlParity = 0
              menuService.setCurrentMenu(menu);
              currentList = menu.subMenus;
              return;
            }

            console.log("dafuck")

          })
          return true
        }

        // errorPageService.setErrorMsg('Tu usuario no tiene accesso a la ruta solicitada')
        // router.navigate(['/error'])
        router.navigate([allowedRoutes.values().next().value])
        return false
      }),
      catchError((error) => {
        // If there is an error, like no access or roken invalid or something we better just return false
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

function handleMenuRoutes(base: string, menu: MenuDTO, menuIndex: number, menuPath: number[], findUrl?: string, findCallback?: (menuPath: number[], menu: MenuDTO) => void): string[] {

  let newMenuPath = [...menuPath, menuIndex]

  if (base.endsWith('/'))
    base = base.slice(0, -1);

  let menuRoute = menu.ruta;

  if (!menuRoute)
    menuRoute = ''

  if (menuRoute.startsWith('/'))
    menuRoute = menuRoute.slice(1);

  let newBase = `${base}/${menuRoute}`;

  if (findUrl && findCallback && findUrl == newBase) {
    findCallback(newMenuPath, menu);
  }

  if (!menu.subMenus || (menu.subMenus.length == 0)) {
    return [newBase];
  }

  let subRoutes = menu.subMenus.map((subMenu, index) => {
    // Good old recursion
    // UPDATE: We have to ignore the paret menu route.
    //         Just send an empty string instead
    return handleMenuRoutes('', subMenu, index, newMenuPath, findUrl, findCallback);
  })

  let routeList = subRoutes.flat()

  if (menu.url && newBase != '' && newBase != '/')
    routeList.push(newBase)

  return routeList;
}
