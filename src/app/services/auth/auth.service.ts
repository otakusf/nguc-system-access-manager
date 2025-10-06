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
  private sub?: string;
  private email?: string;
  private appUrl: string;

  constructor(
    @Inject('environment') readonly environment: any,
    readonly router: Router
  ) { 
       this.appUrl = environment.ENV_APP_BASE_URL;
  }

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

    //FIXME: remove this once data is ok
    if (this.idenfitication.length == 9)
      this.idenfitication = '0' + this.idenfitication;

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

    let token = this.getToken();
    if (!token)
      throw new Error("No token available");

    if (this.sub)
      return this.sub

    const decoded = jwtDecode<UcuencaJwtPayload>(token);

    if (decoded.sub) {
      this.sub = decoded.sub;
    }

    if (decoded.usuarioData.email)
      this.email = decoded.usuarioData.email;

    return this.sub ?? this.email ?? `${this.getUserName()}@ucuenca.edu.ec`
  }

  cleanSession() {
    // We dont have to remove the user data from memory since it will be deleted once
    // the pages reloads
    localStorage.removeItem('token');
    localStorage.removeItem('token');
    this.setToken(undefined);
  }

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
      window.location.href = `https://${this.appUrl}`;
    }, 500);
  }

}
