import { Component, input} from '@angular/core';
import { AccordionModule } from 'primeng/accordion';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { UnitInfoService } from '../../services/unit-info/unit-info.service';
import { ActivatedRoute, Router } from '@angular/router';
import { MenuDTO } from '../../declarations/dto/MenuDTO';
import { PopoverModule } from 'primeng/popover';

@Component({
  selector: 'menu-entry',
  imports: [
    AccordionModule,
    ButtonModule,
    PopoverModule,
    CommonModule
  ],
  templateUrl: './menu-entry.component.html',
  styleUrl: './menu-entry.component.scss'
})
export class MenuEntryComponent {

  menuData = input<MenuDTO>();

  // Since this use of the accordeon is unusual, 
  // is better to use scoped tokens
  accordeonTheme = {
    header: {
      color: '{text.color}',
      hoverColor: '{text.color}',
      activeColor: '{text.color}',
      padding: '0.25rem 0.25rem 0.25rem 0.75rem',
      fontWeight: '600',
      borderRadius: '0',
      borderWidth: '0',
      borderColor: '{content.border.color}',
      background: '{panel.background}',
      hoverBackground: '{panel.background}',
      activeBackground: '{panel.background}',
      activeHoverBackground: '{panel.background}',
      focusRing: {
          width: '{focus.ring.width}',
          style: '{focus.ring.style}',
          color: '{focus.ring.color}',
          offset: '-1px',
          shadow: '{focus.ring.shadow}'
      },
      toggleIcon: {
          color: '{text.muted.color}',
          hoverColor: '{text.color}',
          activeColor: '{text.color}',
          activeHoverColor: '{text.color}'
      },
      first: {
          topBorderRadius: '{content.border.radius}',
          borderWidth: '0'
      },
      last: {
          bottomBorderRadius: '{content.border.radius}',
          activeBottomBorderRadius: '0'
      }
    },
    content: {
        borderWidth: '0',
        borderColor: '{content.border.color}',
        background: '{panel.background}',
        color: '{text.color}',
        padding: '0 1rem 1rem 1rem'
    },
    panel:{
      borderWidth: '0'
    }
  }

  constructor (
    private readonly unitInfoService: UnitInfoService,
    private readonly router: Router,
    private readonly activatedRoute: ActivatedRoute
  ){
    

  }

  ngOnInit(){
  }

  active(){
    return this.router.url.endsWith(this.menuData()?.ruta!);
  }

  buildIconClass(){
    if (this.isMaterialIcon())
      return 'icon material-icons material-symbols-outlined';

    return `icon pi ${this.menuData()!.icono}`;
  }

  isMaterialIcon(){
    let icon = this.menuData()!.icono;
    return !icon.startsWith('pi ') || !icon.startsWith('pi-');
  }

  redirect(menu: MenuDTO){
    if (menu.unit && menu.unit.length == 1){
      // When setting a list, the current route will be set as undefinded
      this.unitInfoService.setUnitList(menu.unit);
      // Since there is only one unit we better just set it
      this.unitInfoService.setCurrentUnit(menu.unit[0]);
      // Redirect to the URL
      this.router.navigate([menu.ruta]);
      return;
    }

    if (menu.unit && menu.unit.length > 1){
      // When setting a list, the current route will be set as undefinded
      // With multiple units we dont set a unit as default
      this.unitInfoService.setUnitList(menu.unit);
      // Redirect to the URL
      this.router.navigate([menu.ruta]);
      return;
    }
    
    // When we have 0 units is better to clean everything
    this.unitInfoService.setUnitList([]);
    this.unitInfoService.setCurrentUnit(undefined);
    // Redirect to the URL
    this.router.navigate([menu.ruta]);

  }


}
  