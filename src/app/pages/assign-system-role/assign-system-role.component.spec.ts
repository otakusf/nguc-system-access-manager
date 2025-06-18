import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssignSystemRoleComponent } from './assign-system-role.component';

describe('AssignSystemRoleComponent', () => {
  let component: AssignSystemRoleComponent;
  let fixture: ComponentFixture<AssignSystemRoleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AssignSystemRoleComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AssignSystemRoleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
