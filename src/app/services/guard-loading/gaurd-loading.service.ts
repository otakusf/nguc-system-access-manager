import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class GaurdLoadingService {

  auth_loading = signal(false);
  access_loading = signal(false);


  setAuthLoading(loading: boolean){
    this.auth_loading.set(loading);
  }

  setAccessLoading(loading: boolean){
    this.access_loading.set(loading);
  }

}
