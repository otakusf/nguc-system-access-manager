import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgucPersonService } from 'nguc-person-service';
import { AuthService } from '../../../services/auth/auth.service';
import { UserInfoService } from '../../../services/user-info/user-info.service';
import { LoadingFrogComponent } from "../../../components/loading-frog/loading-frog/loading-frog.component";

@Component({
  selector: 'app-sso-callback',
  imports: [LoadingFrogComponent],
  templateUrl: './sso-callback.component.html',
  styleUrl: './sso-callback.component.scss'
})
export class SsoCallbackComponent {

  constructor (
    private readonly activatedRoute: ActivatedRoute,
    private readonly router: Router,
    private readonly authService: AuthService,
    private readonly personService: NgucPersonService, 
    private readonly userInfoService: UserInfoService
  ){}

  ngOnInit(){
    const token = this.activatedRoute.snapshot.queryParamMap.get('token');


    if (!token){
      throw new Error("Token parameter not present")
    }

    this.authService.setToken(token);

    this.redirect();
  }

  redirect(){

    let route = localStorage.getItem('redirect');

    // allways clean this
    localStorage.removeItem('redirect');
    if (!route)
      route = '/'

    if (!route.startsWith('/'))
      route = '/' + route;

    console.log('redirecting to ' +route);
    this.router.navigate([route]);


  }

}
