import { TestBed } from '@angular/core/testing';

import { UserRoleUnitService } from './user-role-unit.service';

describe('UserRoleUnitService', () => {
  let service: UserRoleUnitService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UserRoleUnitService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
