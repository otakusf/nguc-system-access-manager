import { Injectable} from '@angular/core';
import { SsoService } from '../sso/sso.service';
import { AuthService } from '../auth/auth.service';

@Injectable({
  providedIn: 'root'
})
export class TokenRenewService {

  
  polling = false; 
  private tokenRenewTimeOut!: any;

  // Timer to show a warning of inactivity
  private readonly timeOutTokenRenew = 25 * 60 * 1000; // 40 minutes
  // private readonly timeOutTokenRenew = 10 * 1000; // 40 minutes
  // private readonly resetTimerActivityBound = this.resetTimerActivityWarning.bind(this); // Store the bound function

  constructor(
    private readonly ssoService: SsoService,
    private readonly authService: AuthService
  ) { }


  startTokenRenew(firstTimeOut?: number) {
    
    console.log('renew')
    // We use a boolean to check if the service is running
    // and avoid multiple timeouts
    if (this.polling)
      return;

    let timeout = firstTimeOut

    if (!timeout)
      timeout = this.timeOutTokenRenew;


    this.tokenRenewTimeOut= setTimeout(() => {
      this.fetchNewToken();
    }, timeout);
    this.polling = true;
  }

  private fetchNewToken(): void {
    
    this.ssoService.renewToken().subscribe({
      next: (data) => {
        this.authService.setToken(data);
        this.scheduleNextRequest();
      },
      error: (error) => {
        console.error('API Polling Error:', error);
        this.scheduleNextRequest(); // Continue polling even if an error occurs
      }
    }
    );
  }

  private scheduleNextRequest(): void {
    setTimeout(() => this.fetchNewToken(), this.timeOutTokenRenew);
  }


  stopTokenRenew(){
    this.polling= false;
    clearTimeout(this.tokenRenewTimeOut)
  }
  
}
