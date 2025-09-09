import { Inject, Injectable } from '@angular/core';
import { jwtDecode } from "jwt-decode";
import { UcuencaJwtPayload } from '../../declarations/dto/UcuencaJWTPayload';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private token?: string;
  private idenfitication?: string;
  private username?: string;

  constructor(
    @Inject('environment') readonly environment: any,
    readonly router: Router
  ) { }

  setToken(token: string | undefined) {

    if (token)
      localStorage.setItem('token', token);
    else
      localStorage.removeItem('token');
    this.token = token;
  }

  getToken() {

    if (this.token)
      return this.token

    let localToken = localStorage.getItem('token');

    if (!localToken)
      throw new Error("No token available");

    this.token = localToken;
    return localToken
  }

  isTokenVigent() {
    let token = this.getToken();
    const decoded = jwtDecode<UcuencaJwtPayload>(token);
    const currentTime = Math.floor(Date.now() / 1000);

    return decoded.exp > currentTime;
  }

  // The function returns the remaining time of the token in milliseconds
  getTokenRemaingTime() {
    let token = this.getToken();

    const decoded = jwtDecode<UcuencaJwtPayload>(token);
    const expirationTime = decoded.exp * 1000;
    return expirationTime - Date.now();
  }

  getUserIdentification() {

    let token = this.getToken();
    if (!token)
      throw new Error("No token available");

    if (this.idenfitication)
      return this.idenfitication

    const decoded = jwtDecode<UcuencaJwtPayload>(token);

    this.idenfitication = decoded.cedula!;


    return this.idenfitication;
  }

  getUserName() {

    // yes, use the getToken function to make sure that we at least try to read
    // from local storage
    let token = this.getToken();
    if (!token)
      throw new Error("No token available");

    if (this.username)
      return this.username

    const decoded = jwtDecode<UcuencaJwtPayload>(token);

    this.username = decoded.usuarioData.username!;

    return this.username;

  }

  getEmail() {
    return `${this.getUserName()}@ucuenca.edu.ec`
  }

  cleanSession() {
    // We dont have to remove the user data from memory since it will be deleted once
    // the pages reloads
    localStorage.removeItem('token');
    localStorage.removeItem('token');
    this.setToken(undefined);
  }

  // endSession() {
  //   localStorage.clear();
  //   sessionStorage.clear();
  //   // The timer will clean the token and session data automatically
  //   // we just have to redirect to the login
  //   // We do it like that so if the user reloads the page instead
  //   // of clicking the modal the we are sure that the session data is deleted
  //   let baseUrl: string = this.environment.ENV_APP_BASE_URL;

  //   if (baseUrl.endsWith('/'))
  //     baseUrl = baseUrl.slice(0, -1);

  //   // Save it (just in case) to have a chance to redirct where the user want
  //   localStorage.setItem('redirect', this.router.url);

  //   let ssoBaseUrl: string = this.environment.ENV_LOGOUT_URL;
  //   if (ssoBaseUrl.endsWith('/'))
  //     ssoBaseUrl = ssoBaseUrl.slice(0, -1);

  //   // window.location.href = `${ssoBaseUrl}/auth?app_id=${this.environment.ENV_APP_CODE}&redirect_url=${baseUrl}/sso_callback`;
  //   window.location.href = `${ssoBaseUrl}`;
  // }

  endSession() {
    localStorage.clear();
    sessionStorage.clear();
    let ssoBaseUrl: string = this.environment.ENV_LOGOUT_URL;
    if (ssoBaseUrl.endsWith('/')) {
      ssoBaseUrl = ssoBaseUrl.slice(0, -1);
    }
    const logoutWindow = window.open(
      ssoBaseUrl,
      '_blank',
      'width=1,height=1,left=0,top=0,scrollbars=no,status=no,resizable=no'
    );
    setTimeout(() => {
      logoutWindow?.close();
      window.location.href = '/system-access-manager/application';;
    }, 500); 
  }

}
