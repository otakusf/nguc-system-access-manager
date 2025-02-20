import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ErrorPageService {

  errorMsg = signal("La página que estas buscando no existe!");

  constructor() { }

  setErrorMsg(errorMsg: string){
    this.errorMsg.set(errorMsg);
  }
}
