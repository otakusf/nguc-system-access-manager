import { Injectable, signal } from '@angular/core';
import { AuthService } from '../auth/auth.service';

@Injectable({
  providedIn: 'root'
})
export class ActivityService {

  showActivityWarning = signal(false);
  showSessionEnd = signal(false);

  private inactivityTimeout!: any;
  private sessionEndTimeout!: any;

  // Timer to show a warning of inactivity
  private readonly timeoutActivityWarning = 40* 60 * 1000; // 40 minutes
  private readonly resetTimerActivityBound = this.resetTimerActivityWarning.bind(this); // Store the bound function

  // Timer to end session
  private readonly timeoutEndSession =  45* 60 * 1000; // 45 minutes
  private readonly resetTimerEndSessionBound = this.resetTimerEndSession.bind(this); // Store the bound function


  constructor(
    readonly authService: AuthService
  ) {
    this.startActivityWarningTimer();
  }

  private startActivityWarningTimer() {
    ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'].forEach(event => {
      document.body.addEventListener(event, this.resetTimerActivityBound);
      document.body.addEventListener(event, this.resetTimerEndSessionBound);
    });

    this.resetTimerActivityWarning(); // Initialize the timer
    this.resetTimerEndSession(); // Initialize the timer
  }

  private resetTimerEndSession() {
    clearTimeout(this.sessionEndTimeout);
    this.sessionEndTimeout= setTimeout(() => {
      this.onSessionEnd();
    }, this.timeoutEndSession);
  }

  private resetTimerActivityWarning() {
    clearTimeout(this.inactivityTimeout);
    this.inactivityTimeout= setTimeout(() => {
      this.onInactivity();
    }, this.timeoutActivityWarning);
  }

  private onInactivity() {
    this.showActivityWarning.set(true);
  }

  private onSessionEnd() {
    console.log('closing session')
    clearTimeout(this.inactivityTimeout);

    ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'].forEach(event => {
      document.body.removeEventListener(event, this.resetTimerActivityBound);
      document.body.removeEventListener(event, this.resetTimerEndSessionBound); // Now it works correctly
    });

    this.showActivityWarning.set(false);
    this.showSessionEnd.set(true);


    this.authService.cleanSession();
  }


  setShowActivityWarning(show: boolean){
    this.showActivityWarning.set(show);
  }

  ngOnDestroy() {
    ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'].forEach(event => {
      document.body.removeEventListener(event, this.resetTimerActivityBound); // Now it works correctly
      document.body.removeEventListener(event, this.resetTimerEndSessionBound); // Now it works correctly
    });
    clearTimeout(this.inactivityTimeout);
  }
}
