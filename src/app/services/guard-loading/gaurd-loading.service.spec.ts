import { TestBed } from '@angular/core/testing';

import { GaurdLoadingService } from './gaurd-loading.service';

describe('GaurdLoadingService', () => {
  let service: GaurdLoadingService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(GaurdLoadingService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
