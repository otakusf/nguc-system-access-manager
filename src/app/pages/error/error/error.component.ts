import { Component } from '@angular/core';
import { ErrorPageService } from '../../../services/error-page/error-page.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-error',
  imports: [],
  templateUrl: './error.component.html',
  styleUrl: './error.component.scss'
})
export class ErrorComponent {

  constructor(
    readonly router:Router, 
    readonly errorPageService: ErrorPageService
  ){}

  navigateToRoot(){
    this.router.navigate(['/'])
  }

}
