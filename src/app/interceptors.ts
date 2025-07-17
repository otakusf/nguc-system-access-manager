import { HttpEvent, HttpHandlerFn, HttpRequest } from "@angular/common/http";
import { inject } from "@angular/core";
import { Observable } from "rxjs";
import { AuthService } from "./services/auth/auth.service";
import { environment } from "../environments/environment";

export function tokenInterceptor(req: HttpRequest<unknown>, next: HttpHandlerFn): Observable<HttpEvent<unknown>> {
  
  let authService = inject(AuthService);

  // let token = authService.getToken();
  let token = 'noToken'

  // if (environment.ENV != 'prod' || req.url.includes('system-access')) {
  //   token = authService.getToken();
  // }

  if ( req.url.includes('system-access')) {
    token = authService.getToken();
  }

  const withToken = req.clone({
    headers: req.headers.append('token', token),
  })


  return next(withToken);
}

