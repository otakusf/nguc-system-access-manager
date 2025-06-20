import { inject } from '@angular/core';
import { CanActivateChildFn, Router } from '@angular/router';
import { AuthService } from '../../services/auth/auth.service';
import { UserInfoService } from '../../services/user-info/user-info.service';
import { catchError, map, of, reduce } from 'rxjs';
import { NgucPersonService } from 'nguc-person-service';
import { environmentToken } from '../../services/tokens';
import { GaurdLoadingService } from '../../services/guard-loading/gaurd-loading.service';
import { TokenRenewService } from '../../services/token-renew/token-renew.service';
import { ErrorPageService } from '../../services/error-page/error-page.service';

export const authGuard: CanActivateChildFn = (childRoute, state) => {

  let authService = inject(AuthService);
  let personSevice = inject(NgucPersonService);
  let userInfoService = inject(UserInfoService);
  let guardLoadingService = inject(GaurdLoadingService);
  let tokenRenewService = inject(TokenRenewService);
  let errorPageService = inject(ErrorPageService);
  let router = inject(Router);

  try {
    authService.getToken();
  } catch {

    // if getting the token gives an error then there is no token
    // available, redirect to login
    redirectToSso(childRoute.url[0].path);
    return of(false);
  }

  if (!authService.isTokenVigent()) {
    redirectToSso(childRoute.url[0].path);
    return of(false);
  }

  let remaining = authService.getTokenRemaingTime();
  let fiveMinutes = 5 * 60 * 1000;

  let initialTimeOut = remaining - fiveMinutes

  // If the remaining is less than 5 minutes update the token as soon as possible
  if (initialTimeOut < 0) {
    initialTimeOut = 0;
  }

  tokenRenewService.startTokenRenew(initialTimeOut);

  let idenfitication = authService.getUserIdentification();

  if (!userInfoService.naturalPerson()) {
    guardLoadingService.setAuthLoading(true);
    return personSevice.fetchNaturalPersonByIdentification(idenfitication).pipe(
      map((res) => {
        userInfoService.setNaturalPerson(res);
        guardLoadingService.setAuthLoading(false);

        return true;
      }),
      catchError((error) => {
        errorPageService.setErrorMsg('No se pudo recuperar tu información de usuario')
        guardLoadingService.setAuthLoading(false);
        router.navigate(['/error'])
        return of(false); // Deny access
      })
    );
  }

  guardLoadingService.setAuthLoading(false);
  return of(true);


};


function redirectToSso(returnPath: string) {


  let authService = inject(AuthService);
  let environment = inject(environmentToken) as any;

  authService.cleanSession();
  let baseUrl: string = environment.ENV_APP_BASE_URL;

  if (baseUrl.endsWith('/'))
    baseUrl = baseUrl.slice(0, -1);

  // Save it (just in case) to have a chance to redirct where the user want
  localStorage.setItem('redirect', returnPath);
  window.location.href = `${environment.ENV_SSO_BASE_URL}/auth?app_id=${environment.ENV_APP_CODE}&redirect_url=${baseUrl}/sso_callback`;

}
