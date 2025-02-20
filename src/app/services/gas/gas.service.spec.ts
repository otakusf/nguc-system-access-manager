import { TestBed } from '@angular/core/testing';

import { GASService } from './gas.service';

describe('MenuService', () => {
  let service: GASService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(GASService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
