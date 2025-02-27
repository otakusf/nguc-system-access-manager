import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { MenuModule } from 'primeng/menu';
import {  BadgeModule } from 'primeng/badge';
import { OverlayBadgeModule } from 'primeng/overlaybadge';
import { AvatarModule } from 'primeng/avatar';
import { AvatarGroupModule } from 'primeng/avatargroup';
import { CommonModule } from '@angular/common';
import { PanelMenuModule } from 'primeng/panelmenu';
import { LoadingFrogComponent } from "./components/loading-frog/loading-frog/loading-frog.component";
import { GaurdLoadingService } from './services/guard-loading/gaurd-loading.service';
import { ActivityService } from './services/activity/activity.service';
import { DialogModule } from 'primeng/dialog';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-root',
  imports: [
    PanelMenuModule,
    RouterOutlet,
    ButtonModule,
    BadgeModule,
    OverlayBadgeModule,
    AvatarModule,
    AvatarGroupModule,
    CommonModule,
    MenuModule,
    DialogModule,
    LoadingFrogComponent
],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'nguc-template-19';


  constructor(
    readonly guardLoadingService: GaurdLoadingService,
    readonly http: HttpClient
  ){

  }

  toggleDarkMode() {
    const element = document.querySelector('html');
    element!.classList.toggle('my-app-dark');
  }


}
