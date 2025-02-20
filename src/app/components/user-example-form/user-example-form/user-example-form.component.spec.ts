import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserExampleFormComponent } from './user-example-form.component';

describe('UserExampleFormComponent', () => {
  let component: UserExampleFormComponent;
  let fixture: ComponentFixture<UserExampleFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserExampleFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserExampleFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
