import { TestBed } from '@angular/core/testing';

import { TypeUnitService } from './type-unit.service';

describe('TypeUnitService', () => {
  let service: TypeUnitService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TypeUnitService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
