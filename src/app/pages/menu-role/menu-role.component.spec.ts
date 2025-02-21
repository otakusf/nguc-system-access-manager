import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MenuRoleComponent } from './menu-role.component';

describe('MenuRoleComponent', () => {
  let component: MenuRoleComponent;
  let fixture: ComponentFixture<MenuRoleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MenuRoleComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MenuRoleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
