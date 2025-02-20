import { TestBed } from '@angular/core/testing';

import { TokenRenewService } from './token-renew.service';

describe('TokenRenewService', () => {
  let service: TokenRenewService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TokenRenewService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
