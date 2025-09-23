import { Component } from '@angular/core';
import { ErrorPageService } from '../../../services/error-page/error-page.service';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { AuthService } from '../../../services/auth/auth.service';

@Component({
  selector: 'app-error',
  standalone: true,
  imports: [ButtonModule],
  templateUrl: './error.component.html',
  styleUrl: './error.component.scss'
})
export class ErrorComponent {

  constructor(
    readonly router: Router,
    readonly errorPageService: ErrorPageService,
    readonly authService: AuthService
  ) { }

  navigateToRoot() {
    this.router.navigate(['/'])
  }

  logOut() {
    this.authService.cleanSession();
    this.authService.endSession();
  }

}
