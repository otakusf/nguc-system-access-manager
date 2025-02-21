import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserRoleUnitComponent } from './user-role-unit.component';

describe('UserRoleUnitComponent', () => {
  let component: UserRoleUnitComponent;
  let fixture: ComponentFixture<UserRoleUnitComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserRoleUnitComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserRoleUnitComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
