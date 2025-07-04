import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RolesUnitsComponent } from './roles-units.component';

describe('RolesUnitsComponent', () => {
  let component: RolesUnitsComponent;
  let fixture: ComponentFixture<RolesUnitsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RolesUnitsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RolesUnitsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
