import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LoadingFrogComponent } from './loading-frog.component';

describe('LoadingFrogComponent', () => {
  let component: LoadingFrogComponent;
  let fixture: ComponentFixture<LoadingFrogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoadingFrogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LoadingFrogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
