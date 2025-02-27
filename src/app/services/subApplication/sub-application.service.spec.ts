import { TestBed } from '@angular/core/testing';

import { SubApplicationService } from './sub-application.service';

describe('SubApplicationService', () => {
  let service: SubApplicationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SubApplicationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
