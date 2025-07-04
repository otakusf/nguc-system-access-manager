import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApplicationsMenusComponent } from './applications-menus.component';

describe('ApplicationsMenusComponent', () => {
  let component: ApplicationsMenusComponent;
  let fixture: ComponentFixture<ApplicationsMenusComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ApplicationsMenusComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ApplicationsMenusComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
